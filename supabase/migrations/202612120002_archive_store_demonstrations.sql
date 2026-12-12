begin;

-- Archive exact IDs without losing payment, ownership, or delivery history.
create table if not exists public.archived_demo_records (
  source_table text not null check (source_table in ('profiles','pedidos','avaliacoes',
    'avaliacoes_produtos','support_tickets','join_interests','admin_reminders','admin_notifications')),
  source_id uuid not null,
  reason text not null,
  archived_at timestamptz not null default now(),
  previous_banned_until timestamptz,
  primary key (source_table,source_id)
);
alter table public.archived_demo_records enable row level security;
revoke all on public.archived_demo_records from public, anon, authenticated;

create or replace function public.store_record_is_active(p_table text, p_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (
    select 1 from public.archived_demo_records
    where source_table = p_table and source_id = p_id
  );
$$;
revoke all on function public.store_record_is_active(text,uuid) from public, anon, authenticated;
grant execute on function public.store_record_is_active(text,uuid) to anon, authenticated, service_role;

do $$
declare table_name text;
begin
  foreach table_name in array array['profiles','pedidos','avaliacoes','avaliacoes_produtos',
    'support_tickets','join_interests','admin_reminders','admin_notifications'] loop
    execute format('drop policy if exists unarchived_store_records on public.%I',table_name);
    execute format('create policy unarchived_store_records on public.%I as restrictive for select to anon, authenticated
      using (public.store_record_is_active(%L,id))',table_name,table_name);
  end loop;
end;
$$;

-- The public review projection runs with its owner's rights, so enforce the
-- archive and verified-purchase rules directly as well.
create or replace view public.public_reviews with (security_barrier=true) as
select r.id, split_part(trim(r.nome_cliente),' ',1) || case when position(' ' in trim(r.nome_cliente))>0
    then ' ' || left(split_part(trim(r.nome_cliente),' ',2),1) || '.' else '' end as nome_cliente,
  r.nota, r.comentario, r.created_at
from public.avaliacoes r
join public.pedidos p on p.id=r.pedido_id and p.user_id=r.user_id
where r.publicado and lower(p.status)='entregue' and p.status_pagamento='approved'
  and public.store_record_is_active('avaliacoes',r.id)
  and public.store_record_is_active('pedidos',p.id)
  and public.store_record_is_active('profiles',r.user_id);

create or replace function public.skip_archived_demo_email()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not public.store_record_is_active('profiles',new.user_id)
    or not public.store_record_is_active('pedidos',new.pedido_id)
    or not public.store_record_is_active('support_tickets',new.support_id)
    or not public.store_record_is_active('join_interests',new.join_interest_id)
  then return null; end if;
  return new;
end;
$$;
revoke all on function public.skip_archived_demo_email() from public, anon, authenticated;
drop trigger if exists skip_archived_demo_email on public.customer_email_outbox;
create trigger skip_archived_demo_email before insert on public.customer_email_outbox
  for each row execute function public.skip_archived_demo_email();

create or replace function public.skip_archived_demo_notification()
returns trigger language plpgsql security definer set search_path = '' as $$
declare source_table text;
begin
  source_table := case
    when new.kind in ('support_received','support_updated') then 'support_tickets'
    when new.kind='join_received' then 'join_interests'
    when new.kind in ('payment_approved','payment_stock_review','order_changed') then 'pedidos'
  end;
  if not public.store_record_is_active(source_table,new.source_id) then return null; end if;
  return new;
end;
$$;
revoke all on function public.skip_archived_demo_notification() from public, anon, authenticated;
drop trigger if exists skip_archived_demo_notification on public.admin_notifications;
create trigger skip_archived_demo_notification before insert on public.admin_notifications
  for each row execute function public.skip_archived_demo_notification();

commit;
