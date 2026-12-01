begin;

-- Only invalidation topics are replicated. Orders, messages, customer details,
-- pricing tables and the email queue remain outside the public replication feed.
create table public.store_update_signals (
  id uuid primary key default gen_random_uuid(),
  audience text not null check (audience in ('public','account','admin')),
  topic text not null check (topic in ('catalog','pricing','orders','support','interests','notifications','customers','reminders','reviews','profile')),
  user_id uuid,
  revision bigint not null default 1,
  updated_at timestamptz not null default clock_timestamp(),
  unique nulls not distinct (audience,topic,user_id),
  check ((audience='account') = (user_id is not null)),
  check (audience<>'public' or topic in ('catalog','pricing','reviews'))
);
alter table public.store_update_signals enable row level security;
revoke all on public.store_update_signals from public,anon,authenticated;
grant select on public.store_update_signals to anon,authenticated;
create policy signals_public on public.store_update_signals for select to anon,authenticated
  using (audience='public');
create policy signals_account on public.store_update_signals for select to authenticated
  using (audience='account' and user_id=(select auth.uid()) and (select public.account_mfa_allowed()));
create policy signals_admin on public.store_update_signals for select to authenticated
  using (audience='admin' and (select public.is_admin()) and (select public.account_mfa_allowed()));

create function public.emit_store_update(p_audience text,p_topic text,p_user uuid default null)
returns void language sql security definer set search_path='' as $$
  insert into public.store_update_signals(audience,topic,user_id)
  values(p_audience,p_topic,p_user)
  on conflict (audience,topic,user_id) do update
    set revision=public.store_update_signals.revision+1,updated_at=clock_timestamp();
$$;
revoke all on function public.emit_store_update(text,text,uuid) from public,anon,authenticated;

create function public.signal_store_change() returns trigger
language plpgsql security definer set search_path='' as $$
declare changed jsonb; owner_id uuid; topic text;
begin
  changed := case when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end;
  if tg_table_name in ('produtos','categorias') then
    perform public.emit_store_update('public','catalog');
    if tg_table_name='produtos' then perform public.emit_store_update('public','pricing'); end if;
  elsif tg_table_name='affiliate_prices' then
    perform public.emit_store_update('public','pricing');
    perform public.emit_store_update('admin','pricing');
  elsif tg_table_name in ('affiliate_access','customer_prices') then
    owner_id := (changed->>'user_id')::uuid;
    perform public.emit_store_update('account','pricing',owner_id);
    perform public.emit_store_update('admin','pricing');
    perform public.emit_store_update('admin','customers');
  elsif tg_table_name='profiles' then
    perform public.emit_store_update('account','profile',(changed->>'id')::uuid);
    perform public.emit_store_update('admin','customers');
  elsif tg_table_name in ('admin_notifications','admin_reminders') then
    perform public.emit_store_update('admin',case when tg_table_name='admin_notifications' then 'notifications' else 'reminders' end);
  else
    topic := case tg_table_name when 'pedidos' then 'orders' when 'pedido_alteracoes' then 'orders'
      when 'support_tickets' then 'support' when 'join_interests' then 'interests' when 'avaliacoes' then 'reviews' when 'avaliacoes_produtos' then 'reviews' end;
    if topic is not null then
      perform public.emit_store_update('admin',topic);
      owner_id := (changed->>'user_id')::uuid;
      if owner_id is not null then perform public.emit_store_update('account',topic,owner_id); end if;
      if topic='reviews' then perform public.emit_store_update('public','reviews'); end if;
    end if;
  end if;
  return null;
end $$;
revoke all on function public.signal_store_change() from public,anon,authenticated;

do $$
declare source text;
begin
  foreach source in array array['produtos','categorias','affiliate_prices','affiliate_access','customer_prices','profiles','admin_notifications','admin_reminders','pedidos','pedido_alteracoes','support_tickets','join_interests','avaliacoes','avaliacoes_produtos'] loop
    execute format('create trigger store_signal after insert or update or delete on public.%I for each row execute function public.signal_store_change()',source);
  end loop;
  if exists(select 1 from pg_publication where pubname='supabase_realtime') then
    alter publication supabase_realtime add table public.store_update_signals;
  end if;
end $$;

commit;
