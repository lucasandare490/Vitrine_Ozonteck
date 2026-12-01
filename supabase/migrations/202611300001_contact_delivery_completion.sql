begin;

-- Forward-only: no scan/requeue of historical accounts, interests or orders.
alter table public.customer_email_outbox drop constraint if exists customer_email_outbox_event_check;
alter table public.customer_email_outbox add constraint customer_email_outbox_event_check check (event in
  ('welcome','payment_pending','payment_approved','payment_stock_review','payment_rejected','order_changed',
   'order_shipped','pickup_ready','order_delivered','order_cancelled','refund_confirmed',
   'support_received','support_updated','join_received'));
alter table public.admin_notifications drop constraint if exists admin_notifications_kind_check;
alter table public.admin_notifications add constraint admin_notifications_kind_check check (kind in
  ('support_received','support_updated','join_received','payment_approved','payment_stock_review','order_changed'));

create or replace function public.queue_order_email() returns trigger
language plpgsql security definer set search_path='' as $$
declare o public.pedidos%rowtype; e text;
begin
  if tg_op='UPDATE' and new.status is not distinct from old.status
    and new.status_pagamento is not distinct from old.status_pagamento
    and new.id_pagamento_mp is not distinct from old.id_pagamento_mp then return null; end if;
  -- Keep the deferred trigger and its final-state semantics for legacy orders too.
  select * into o from public.pedidos where id=new.id;
  if not found or o.user_id is null then return null; end if;
  e := case
    when o.status_pagamento='refunded' and o.status='reembolsado' then 'refund_confirmed'
    when o.status='entregue' and o.status_pagamento='approved' then 'order_delivered'
    when o.status='enviado' and o.status_pagamento='approved' then 'order_shipped'
    when o.status='revisao_estoque' and o.status_pagamento='approved' then 'payment_stock_review'
    when o.status='preparando' and o.status_pagamento='approved' then 'payment_approved'
    when o.status='pagamento_recusado' and o.status_pagamento='rejected' then 'payment_rejected'
    when o.status in ('cancelado','cancelled') and o.status_pagamento='cancelled' then 'order_cancelled'
    when o.status='pending' and o.status_pagamento in ('pending','in_process','authorized') and o.id_pagamento_mp is not null then 'payment_pending'
    else null end;
  if e is not null then
    insert into public.customer_email_outbox(dedupe_key,user_id,pedido_id,event)
      values(o.id::text||':'||e,o.user_id,o.id,e) on conflict(dedupe_key) do nothing;
  end if;
  return null;
end $$;

create or replace function public.queue_store_contact_email() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.audience<>'customer' or new.event not in
    ('support_received','support_updated','join_received','payment_approved','payment_stock_review','order_changed') then return null; end if;
  insert into public.customer_email_outbox(dedupe_key,user_id,pedido_id,support_id,join_interest_id,event,audience)
    values(new.dedupe_key||':store',new.user_id,new.pedido_id,new.support_id,new.join_interest_id,new.event,'store') on conflict(dedupe_key) do nothing;
  insert into public.admin_notifications(dedupe_key,kind,source_id)
    values(new.dedupe_key,new.event,coalesce(new.support_id,new.join_interest_id,new.pedido_id)) on conflict(dedupe_key) do nothing;
  return null;
end $$;

-- Both scheduled and scoped claims share the same lock and quota policy.
-- Preserve the existing rolling 100-row/24h total (sent OR attempted).
-- Contacts may use at most 40 slots, reserving 60 for transactional events;
-- each account may use at most 6 contact slots (three customer/store pairs).
-- Saving an interest/ticket is never conditioned on these delivery limits.
create or replace function public.claim_customer_email_job(
  p_include_contacts boolean, p_owner uuid, p_reference uuid, p_kind text, p_stock_review boolean
) returns setof public.customer_email_outbox
language plpgsql security definer set search_path='' as $$
declare picked uuid; total_used bigint; contacts_used bigint;
begin
  if p_kind is not null and (p_kind not in ('support','interest') or p_owner is null or p_reference is null) then return; end if;
  perform pg_catalog.pg_advisory_xact_lock(891021);
  -- An expired sending lease may have reached SMTP before a crash. Hold for
  -- review instead of blindly sending the same message again, even below 5 tries.
  update public.customer_email_outbox set state='failed', error_code='ACCEPTED_ACK_UNCERTAIN', lease=null, locked_until=null
    where state='sending' and locked_until<now();
  update public.customer_email_outbox set state='failed', error_code='ATTEMPTS_EXHAUSTED', lease=null, locked_until=null
    where state='pending' and attempts>=5;
  select count(*), count(*) filter (where event in ('support_received','support_updated','join_received'))
    into total_used, contacts_used from public.customer_email_outbox
    where sent_at>=now()-interval '24 hours' or last_attempt_at>=now()-interval '24 hours';
  if total_used>=100 then return; end if;
  -- A scoped HTTP call must not jump ahead of due order events either.
  if p_kind is not null and exists (select 1 from public.customer_email_outbox
    where pedido_id is not null and state='pending' and attempts<5 and available_at<=now()) then return; end if;
  select q.id into picked from public.customer_email_outbox q
    where q.state='pending' and q.attempts<5 and q.available_at<=now()
      -- Published older workers cannot render the new stock-review event.
      and (p_stock_review or q.event<>'payment_stock_review')
      and (p_include_contacts or (q.audience='customer' and q.join_interest_id is null))
      and (p_kind is null or (q.user_id=p_owner and
        ((p_kind='support' and q.support_id=p_reference and q.event in ('support_received','support_updated'))
         or (p_kind='interest' and q.join_interest_id=p_reference and q.event='join_received'))))
      and (q.event not in ('support_received','support_updated','join_received') or (contacts_used<40 and
        (select count(*) from public.customer_email_outbox u where u.user_id=q.user_id
          and u.event in ('support_received','support_updated','join_received')
          and (u.sent_at>=now()-interval '24 hours' or u.last_attempt_at>=now()-interval '24 hours'))<6))
    order by (q.pedido_id is not null) desc,
      (q.event not in ('support_received','support_updated','join_received')) desc, q.created_at,q.id
    for update of q skip locked limit 1;
  if picked is null then return; end if;
  return query update public.customer_email_outbox set state='sending',attempts=attempts+1,
    lease=gen_random_uuid(),locked_until=now()+interval '5 minutes',last_attempt_at=now()
    where id=picked returning *;
end $$;

create or replace function public.claim_customer_email(p_include_contacts boolean) returns setof public.customer_email_outbox
language sql security definer set search_path='' as $$
  select * from public.claim_customer_email_job(p_include_contacts,null,null,null,false)
$$;
-- Explicit capability boundary, including the older boolean=true worker.
create or replace function public.claim_customer_email_v2() returns setof public.customer_email_outbox
language sql security definer set search_path='' as $$
  select * from public.claim_customer_email_job(true,null,null,null,true)
$$;
create or replace function public.claim_customer_email() returns setof public.customer_email_outbox
language sql security definer set search_path='' as $$select * from public.claim_customer_email(false)$$;
create or replace function public.claim_contact_email(p_owner uuid,p_reference uuid,p_kind text) returns setof public.customer_email_outbox
language sql security definer set search_path='' as $$
  select * from public.claim_customer_email_job(true,p_owner,p_reference,coalesce(p_kind,''),false)
$$;

-- Latest logical event, not the number of sends made by this HTTP invocation.
-- Only a matching customer/store pair for this owner and protocol can complete.
create or replace function public.contact_email_delivery_status(p_owner uuid,p_reference uuid,p_kind text)
returns table(status text,accepted integer,expected integer)
language sql stable security definer set search_path='' as $$
  with latest as (
    select q.* from public.customer_email_outbox q
    where q.user_id=p_owner and q.audience='customer'
      and ((p_kind='support' and q.support_id=p_reference and q.event in ('support_received','support_updated'))
        or (p_kind='interest' and q.join_interest_id=p_reference and q.event='join_received'))
    order by q.created_at desc,q.id desc limit 1
  ), pair as (
    select q.* from public.customer_email_outbox q join latest l
      on q.user_id=l.user_id and q.event=l.event
      and q.support_id is not distinct from l.support_id
      and q.join_interest_id is not distinct from l.join_interest_id
      and ((q.audience='customer' and q.dedupe_key=l.dedupe_key)
        or (q.audience='store' and q.dedupe_key=l.dedupe_key||':store'))
  ), summary as (
    select count(*) filter (where state='sent' and sent_at is not null)::integer as sent,
      coalesce(bool_or(error_code='ACCEPTED_ACK_UNCERTAIN'),false) as uncertain,
      coalesce(bool_or(state in ('failed','skipped')),false) as terminal,
      coalesce(bool_or(attempts>0),false) as attempted from pair
  ) select case when uncertain then 'accepted_ack_uncertain' when terminal then 'failed'
      when sent=2 then 'accepted' when sent>0 then 'partial'
      when attempted then 'retry_pending' else 'queued' end, sent, 2 from summary
$$;

-- Fixed trusted ownership: never inherit the role of a future migration runner.
alter function public.queue_order_email() owner to postgres;
alter function public.queue_store_contact_email() owner to postgres;
alter function public.claim_customer_email_job(boolean,uuid,uuid,text,boolean) owner to postgres;
alter function public.claim_customer_email_v2() owner to postgres;
alter function public.claim_customer_email(boolean) owner to postgres;
alter function public.claim_customer_email() owner to postgres;
alter function public.claim_contact_email(uuid,uuid,text) owner to postgres;
alter function public.contact_email_delivery_status(uuid,uuid,text) owner to postgres;
revoke all on function public.queue_order_email(), public.queue_store_contact_email(),
  public.claim_customer_email_job(boolean,uuid,uuid,text,boolean), public.claim_customer_email_v2(), public.claim_customer_email(boolean),
  public.claim_customer_email(), public.claim_contact_email(uuid,uuid,text),
  public.contact_email_delivery_status(uuid,uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.claim_customer_email_v2(),public.claim_customer_email(boolean),public.claim_customer_email(),
  public.claim_contact_email(uuid,uuid,text),public.contact_email_delivery_status(uuid,uuid,text) to service_role;

notify pgrst, 'reload schema';
commit;
