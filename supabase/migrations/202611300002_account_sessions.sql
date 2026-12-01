-- Install as the database owner. Only explicit, authenticated RPC calls revoke
-- sessions; applying this migration does not change auth tables or their rows.
begin;

create or replace function public.account_sessions_list(p_limit integer default 10, p_offset integer default 0)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  current_session uuid;
  result jsonb;
begin
  if caller is null or public.account_mfa_allowed() is distinct from true then
    raise sqlstate '42501' using message = 'Account session authorization required';
  end if;
  begin
    current_session := (auth.jwt()->>'session_id')::uuid;
  exception when invalid_text_representation then
    raise sqlstate '42501' using message = 'Account session authorization required';
  end;
  -- Hold the current session until the request finishes so a concurrent DELETE
  -- cannot authorize a request using an already-revoked session.
  perform s.id from auth.sessions s
  where s.id = current_session and s.user_id = caller
    and (s.not_after is null or s.not_after > pg_catalog.statement_timestamp())
  for share;
  if not found then
    raise sqlstate '42501' using message = 'Account session authorization required';
  end if;
  if p_limit is null or p_limit < 1 or p_limit > 50 or p_offset is null or p_offset < 0 then
    raise sqlstate '22023' using message = 'Invalid session pagination';
  end if;

  with own as materialized (
    select s.id, s.created_at, s.updated_at, s.user_agent, s.id = current_session as is_current
    from auth.sessions s
    where s.user_id = caller
      and (s.not_after is null or s.not_after > pg_catalog.statement_timestamp())
  ), page as (
    select * from own
    order by is_current desc, created_at desc nulls last, id desc
    limit p_limit offset p_offset
  )
  select pg_catalog.jsonb_build_object(
    'sessions', coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(p)
      order by p.is_current desc, p.created_at desc nulls last, p.id desc) from page p), '[]'::jsonb),
    'total', (select pg_catalog.count(*) from own), 'limit', p_limit, 'offset', p_offset
  ) into result;
  return result;
end;
$$;

create or replace function public.account_session_revoke(p_session_id uuid)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  current_session uuid;
begin
  if caller is null or public.account_mfa_allowed() is distinct from true then
    raise sqlstate '42501' using message = 'Account session authorization required';
  end if;
  begin
    current_session := (auth.jwt()->>'session_id')::uuid;
  exception when invalid_text_representation then
    raise sqlstate '42501' using message = 'Account session authorization required';
  end;
  perform s.id from auth.sessions s
  where s.id = current_session and s.user_id = caller
    and (s.not_after is null or s.not_after > pg_catalog.statement_timestamp())
  for share;
  if not found then
    raise sqlstate '42501' using message = 'Account session authorization required';
  end if;
  if p_session_id is null or p_session_id = current_session then
    raise sqlstate '22023' using message = 'Choose another session';
  end if;

  -- Canonical provider operation (LogoutSession in supabase/auth).
  -- Existing ON DELETE CASCADE FKs remove refresh tokens and AMR claims.
  delete from auth.sessions s where s.id = p_session_id and s.user_id = caller;
  -- Same response for removed, missing and foreign IDs; never disclose row counts.
  -- Existing access JWTs remain usable until they expire where no session check exists.
  return true;
end;
$$;

-- Never let an application role own a SECURITY DEFINER entry point.
alter function public.account_sessions_list(integer, integer) owner to postgres;
alter function public.account_session_revoke(uuid) owner to postgres;
revoke all on function public.account_sessions_list(integer, integer) from public, anon, authenticated, service_role;
revoke all on function public.account_session_revoke(uuid) from public, anon, authenticated, service_role;
grant execute on function public.account_sessions_list(integer, integer) to authenticated;
grant execute on function public.account_session_revoke(uuid) to authenticated;

notify pgrst, 'reload schema';
commit;
