begin;
-- One approved table for every enabled account; preserve prior audit/exception rows as history.
create or replace function public.resolve_customer_prices(p_user_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'enabled', coalesce((select enabled from public.affiliate_access where user_id = p_user_id), false),
    'prices', coalesce((select jsonb_object_agg(p.code,
      case when coalesce(a.enabled, false) then coalesce(f.price, p.price) else p.price end)
      from public.produtos p
      left join public.affiliate_access a on a.user_id = p_user_id
      left join public.affiliate_prices f on f.product_code = p.code
      where coalesce(p.is_deleted, false) = false), '{}'::jsonb)
  );
$$;
revoke all on function public.resolve_customer_prices(uuid) from public, anon, authenticated;
grant execute on function public.resolve_customer_prices(uuid) to service_role;


create or replace function public.admin_set_pricing(
  p_action text, p_user_id uuid default null, p_code text default null,
  p_price numeric default null, p_enabled boolean default null
)
returns void language plpgsql security definer set search_path = '' as $$
declare v_before jsonb; v_after jsonb;
begin
  if not public.is_admin() or not public.account_mfa_allowed() then
    raise exception 'Admin required' using errcode = '42501';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(610090001);
  if p_action not in ('access', 'affiliate') or p_action is null then raise exception 'Invalid action'; end if;
  if p_action in ('access', 'customer') and (p_user_id is null or not exists (
    select 1 from public.profiles where id = p_user_id and role = 'cliente'
  )) then raise exception 'Invalid customer'; end if;
  if p_action <> 'access' then
    if p_code is null or not exists(select 1 from public.produtos where code = p_code and not coalesce(is_deleted,false)) then raise exception 'Invalid product'; end if;
    if p_price is not null and (p_price <= 0 or p_price >= 1000000 or p_price <> round(p_price,2)) then raise exception 'Invalid price'; end if;
  end if;
  if p_action = 'access' then
    if p_enabled is null then raise exception 'Invalid approval'; end if;
    select to_jsonb(a) into v_before from public.affiliate_access a where user_id = p_user_id;
    insert into public.affiliate_access(user_id, enabled) values(p_user_id, p_enabled)
      on conflict(user_id) do update set enabled = excluded.enabled, updated_at = now();
    v_after := jsonb_build_object('enabled', p_enabled);
  elsif p_action = 'affiliate' then
    if p_user_id is not null then raise exception 'Global price has no customer'; end if;
    select to_jsonb(a) into v_before from public.affiliate_prices a where product_code = p_code;
    if p_price is null then delete from public.affiliate_prices where product_code = p_code;
    else insert into public.affiliate_prices values(p_code,p_price) on conflict(product_code) do update set price = excluded.price; end if;
    v_after := jsonb_build_object('price', p_price);
  else
    select to_jsonb(a) into v_before from public.customer_prices a where user_id = p_user_id and product_code = p_code;
    if p_price is null then delete from public.customer_prices where user_id = p_user_id and product_code = p_code;
    else insert into public.customer_prices values(p_user_id,p_code,p_price) on conflict(user_id,product_code) do update set price = excluded.price; end if;
    v_after := jsonb_build_object('price', p_price);
  end if;
  insert into public.pricing_audit(actor,action,user_id,product_code,before_value,after_value)
    values(auth.uid(),p_action,p_user_id,p_code,v_before,v_after);
end;
$$;
commit;
