begin;

-- New events only. No historical customer is contacted by installing this migration.
alter table public.customer_email_outbox add column if not exists audience text not null default 'customer' check (audience in ('customer','store'));
alter table public.customer_email_outbox add column if not exists join_interest_id uuid references public.join_interests(id) on delete cascade;
alter table public.customer_email_outbox drop constraint customer_email_outbox_event_check;
alter table public.customer_email_outbox add constraint customer_email_outbox_event_check check (event in
('welcome','payment_pending','payment_approved','payment_rejected','order_changed','order_shipped','pickup_ready','order_delivered','order_cancelled','refund_confirmed','support_received','support_updated','join_received','payment_approved','order_changed'));
grant select on public.join_interests to service_role;

create table public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  dedupe_key text not null unique,
  kind text not null check (kind in ('support_received','support_updated','join_received')),
  source_id uuid not null,
  created_at timestamptz not null default clock_timestamp(),
  read_at timestamptz
);
create index admin_notifications_recent on public.admin_notifications(created_at desc, id desc);
alter table public.admin_notifications enable row level security;
revoke all on public.admin_notifications from public,anon,authenticated;
grant select on public.admin_notifications to authenticated,service_role;
create policy admin_notifications_read on public.admin_notifications for select to authenticated
  using ((select public.is_admin()) and (select public.account_mfa_allowed()));

create function public.queue_interest_email() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if tg_op='UPDATE' and new.last_submitted_at is not distinct from old.last_submitted_at then return null; end if;
  insert into public.customer_email_outbox(dedupe_key,user_id,join_interest_id,event)
  values(new.id::text||':join:'||floor(extract(epoch from new.last_submitted_at)*1000000)::bigint::text,new.user_id,new.id,'join_received') on conflict(dedupe_key) do nothing;
  return null;
end $$;
create trigger interest_email after insert or update on public.join_interests for each row execute function public.queue_interest_email();

create function public.queue_store_contact_email() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.audience<>'customer' or new.event not in ('support_received','support_updated','join_received','payment_approved','order_changed') then return null; end if;
  insert into public.customer_email_outbox(dedupe_key,user_id,pedido_id,support_id,join_interest_id,event,audience)
    values(new.dedupe_key||':store',new.user_id,new.pedido_id,new.support_id,new.join_interest_id,new.event,'store') on conflict(dedupe_key) do nothing;
  insert into public.admin_notifications(dedupe_key,kind,source_id)
    values(new.dedupe_key,new.event,coalesce(new.support_id,new.join_interest_id,new.pedido_id)) on conflict(dedupe_key) do nothing;
  return null;
end $$;
create trigger store_contact_email after insert on public.customer_email_outbox for each row execute function public.queue_store_contact_email();

-- Only a server authenticated by service_role can claim these jobs. The API validates the actor first.
create function public.claim_contact_email(p_owner uuid,p_reference uuid,p_kind text) returns setof public.customer_email_outbox
language plpgsql security definer set search_path='' as $$
declare picked uuid;
begin
  if p_kind not in ('support','interest') or p_owner is null or p_reference is null then return; end if;
  perform pg_catalog.pg_advisory_xact_lock(891021);
  if (select count(*) from public.customer_email_outbox where sent_at>=now()-interval '24 hours' or last_attempt_at>=now()-interval '24 hours')>=100 then return; end if;
  select id into picked from public.customer_email_outbox
    where user_id=p_owner and event in ('support_received','support_updated','join_received')
      and ((p_kind='support' and support_id=p_reference) or (p_kind='interest' and join_interest_id=p_reference))
      and attempts<5 and ((state='pending' and available_at<=now()) or (state='sending' and locked_until<now()))
    order by created_at,id for update skip locked limit 1;
  if picked is null then return; end if;
  return query update public.customer_email_outbox set state='sending',attempts=attempts+1,lease=gen_random_uuid(),locked_until=now()+interval '5 minutes',last_attempt_at=now() where id=picked returning *;
end $$;
create function public.admin_read_notification(p_id uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null or not public.is_admin() or not public.account_mfa_allowed() then raise exception 'ADMIN_REQUIRED'; end if;
  update public.admin_notifications set read_at=coalesce(read_at,clock_timestamp()) where id=p_id;
end $$;
revoke all on function public.queue_interest_email(),public.queue_store_contact_email(),public.claim_contact_email(uuid,uuid,text),public.admin_read_notification(uuid) from public,anon,authenticated;
grant execute on function public.claim_contact_email(uuid,uuid,text) to service_role;
grant execute on function public.admin_read_notification(uuid) to authenticated;
-- Keep the previously published worker from claiming new events.
create function public.claim_customer_email(p_include_contacts boolean) returns setof public.customer_email_outbox
language plpgsql security definer set search_path=public,pg_temp as $$
declare picked uuid;
begin
  perform pg_advisory_xact_lock(891021);
  if (select count(*) from public.customer_email_outbox where
      sent_at >= now()-interval '24 hours' or last_attempt_at >= now()-interval '24 hours') >= 100 then return; end if;
  update public.customer_email_outbox set state='failed', error_code='ATTEMPTS_EXHAUSTED', lease=null
    where state='sending' and locked_until<now() and attempts>=5;
  select id into picked from public.customer_email_outbox
    where (p_include_contacts or (audience='customer' and join_interest_id is null)) and attempts<5 and ((state='pending' and available_at<=now()) or (state='sending' and locked_until<now()))
    order by created_at for update skip locked limit 1;
  if picked is null then return; end if;
  return query update public.customer_email_outbox set state='sending', attempts=attempts+1,
    lease=gen_random_uuid(), locked_until=now()+interval '5 minutes', last_attempt_at=now()
    where id=picked returning *;
end $$;

create or replace function public.claim_customer_email() returns setof public.customer_email_outbox
language sql security definer set search_path='' as $$select * from public.claim_customer_email(false)$$;
revoke all on function public.claim_customer_email(boolean) from public,anon,authenticated;
grant execute on function public.claim_customer_email(boolean) to service_role;

-- Called only after a person explicitly resubmits their saved interest. No historical sweep.
create function public.ensure_interest_notification(p_owner uuid,p_reference uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
  insert into public.customer_email_outbox(dedupe_key,user_id,join_interest_id,event)
  select id::text||':join:'||floor(extract(epoch from last_submitted_at)*1000000)::bigint::text,user_id,id,'join_received'
  from public.join_interests where id=p_reference and user_id=p_owner
  on conflict(dedupe_key) do nothing;
end $$;
revoke all on function public.ensure_interest_notification(uuid,uuid) from public,anon,authenticated;
grant execute on function public.ensure_interest_notification(uuid,uuid) to service_role;
notify pgrst, 'reload schema';
commit;
