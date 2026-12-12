begin;

-- Prices from the discontinued individual table must stay dormant until saved again.
alter table public.customer_prices add column if not exists active boolean not null default false;

create or replace function public.resolve_customer_prices(p_user_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'enabled', coalesce((select enabled from public.affiliate_access where user_id = p_user_id), false),
    'prices', coalesce((select jsonb_object_agg(p.code,
      case when coalesce(a.enabled, false) then coalesce(c.price, f.price, p.price) else p.price end)
      from public.produtos p
      left join public.affiliate_access a on a.user_id = p_user_id
      left join public.affiliate_prices f on f.product_code = p.code
      left join public.customer_prices c on c.product_code = p.code and c.user_id = p_user_id and c.active
      where coalesce(p.is_deleted, false) = false), '{}'::jsonb)
  );
$$;

create or replace function public.admin_pricing(p_user_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_name text;
begin
  if not public.is_admin() or not public.account_mfa_allowed() then
    raise exception 'Admin required' using errcode = '42501';
  end if;
  if p_user_id is not null then
    select nome into v_name from public.profiles where id = p_user_id and role = 'cliente';
    if not found then raise exception 'Invalid customer'; end if;
  end if;
  return jsonb_build_object(
    'customer_name', v_name,
    'enabled', coalesce((select enabled from public.affiliate_access where user_id = p_user_id), false),
    'products', coalesce((select jsonb_agg(jsonb_build_object('code', p.code, 'name', p.name,
      'price', p.price, 'affiliate_price', f.price, 'customer_price', c.price) order by p.name)
      from public.produtos p left join public.affiliate_prices f on f.product_code = p.code
      left join public.customer_prices c on c.product_code = p.code and c.user_id = p_user_id and c.active
      where coalesce(p.is_deleted, false) = false), '[]'::jsonb),
    'audit', coalesce((select jsonb_agg(x order by x.id desc) from (
      select id, action, product_code, before_value, after_value, created_at from public.pricing_audit
      where user_id is not distinct from p_user_id order by id desc limit 20
    ) x), '[]'::jsonb)
  );
end;
$$;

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
  if p_action not in ('access', 'affiliate', 'customer') or p_action is null then raise exception 'Invalid action'; end if;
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
    if p_price is null then
      update public.customer_prices set active = false where user_id = p_user_id and product_code = p_code and active;
    else
      insert into public.customer_prices(user_id, product_code, price, active) values(p_user_id,p_code,p_price,true)
        on conflict(user_id,product_code) do update set price = excluded.price, active = true;
    end if;
    v_after := jsonb_build_object('price', p_price, 'active', p_price is not null);
  end if;
  insert into public.pricing_audit(actor,action,user_id,product_code,before_value,after_value)
    values(auth.uid(),p_action,p_user_id,p_code,v_before,v_after);
end;
$$;

commit;
