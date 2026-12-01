// Disposable PostgreSQL only. Never reads or revokes a real login.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();
const owner='10000000-0000-0000-0000-000000000001', foreign='10000000-0000-0000-0000-000000000002';
const current='20000000-0000-0000-0000-000000000001', other='20000000-0000-0000-0000-000000000002', stranger='20000000-0000-0000-0000-000000000003';
try {
  await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.uid',true),'')::uuid$$;
    create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('session_id',nullif(current_setting('app.session',true),''))$$;
    create function public.account_mfa_allowed() returns boolean language sql stable as $$select coalesce(current_setting('app.mfa',true),'true')='true'$$;
    create table auth.sessions(id uuid primary key,user_id uuid,created_at timestamptz default now(),updated_at timestamptz default now(),not_after timestamptz,user_agent text,ip inet,refresh_token_hmac_key text);
    create table auth.refresh_tokens(id int,session_id uuid references auth.sessions(id) on delete cascade);
    create table auth.mfa_amr_claims(id int,session_id uuid references auth.sessions(id) on delete cascade);
    grant usage on schema public,auth to authenticated,anon,service_role;`);
  const migration=await readFile('supabase/migrations/202611300002_account_sessions.sql','utf8');
  await db.exec(migration);await db.exec(migration);
  await db.query(`insert into auth.sessions(id,user_id,user_agent,ip,refresh_token_hmac_key) values($1,$4,'Chrome Windows','127.0.0.1','secret'),($2,$4,'Safari iPhone',null,null),($3,$5,'Other person',null,null)`,[current,other,stranger,owner,foreign]);
  await db.query('insert into auth.refresh_tokens values(1,$1);',[other]);
  await db.query('insert into auth.mfa_amr_claims values(1,$1);',[other]);
  async function call(sql,params=[],{uid=owner,session=current,mfa=true,role='authenticated'}={}) {
    await db.query("select set_config('app.uid',$1,false),set_config('app.session',$2,false),set_config('app.mfa',$3,false)",[uid,session,String(mfa)]);
    await db.exec(`set role ${role}`);
    try{return await db.query(sql,params);}finally{await db.exec('reset role');}
  }
  const listed=(await call('select account_sessions_list(1,0) as result')).rows[0].result;
  assert.equal(listed.total,2);assert.equal(listed.sessions[0].id,current);assert.equal(listed.sessions[0].is_current,true);
  assert.deepEqual(Object.keys(listed.sessions[0]).sort(),['created_at','id','is_current','updated_at','user_agent']);
  const second=(await call('select account_sessions_list(1,1) as result')).rows[0].result;
  assert.equal(second.sessions[0].id,other);
  for(const options of [{uid:''},{session:''},{session:'bad'},{session:stranger},{mfa:false}])await assert.rejects(call('select account_sessions_list()',[],options),/authorization required/);
  for(const args of [[0,0],[51,0],[10,-1],[null,0]])await assert.rejects(call('select account_sessions_list($1,$2)',args),/Invalid session pagination/);
  await assert.rejects(call('select account_session_revoke($1)',[current]),/Choose another/);
  await assert.rejects(call('select account_session_revoke($1)',[other],{mfa:false}),/authorization required/);
  assert.equal((await call('select account_session_revoke($1) as ok',[stranger])).rows[0].ok,true);
  assert.equal((await db.query('select count(*)::int as n from auth.sessions where id=$1',[stranger])).rows[0].n,1);
  assert.equal((await call('select account_session_revoke($1) as ok',[other])).rows[0].ok,true);
  await call('select account_session_revoke($1)',[other]);
  assert.equal((await db.query('select count(*)::int as n from auth.refresh_tokens')).rows[0].n,0);
  assert.equal((await db.query('select count(*)::int as n from auth.mfa_amr_claims')).rows[0].n,0);
  assert.equal((await db.query('select count(*)::int as n from auth.sessions where id=$1',[current])).rows[0].n,1);
  await assert.rejects(call('select account_sessions_list()',[],{session:other}),/authorization required/);
  await db.query('update auth.sessions set not_after=now()-interval \'1 minute\' where id=$1',[current]);
  await assert.rejects(call('select account_sessions_list()'),/authorization required/);
  for(const role of ['anon','service_role'])await assert.rejects(call('select account_sessions_list()',[],{role}),/permission denied/);
  console.log('PASS: own sessions, MFA/current-session authorization, pagination, private fields excluded, targeted revocation, cascade, idempotence and ACLs. No real sessions accessed.');
}finally{await db.close();}
