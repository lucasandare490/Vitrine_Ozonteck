// Actual migrations + worker against disposable PostgreSQL and local-only mail transport.
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
import vm from 'node:vm';
const db=new PGlite(), owner='10000000-0000-0000-0000-000000000001', other='10000000-0000-0000-0000-000000000002', ticket='10000000-0000-0000-0000-000000000003';
const read=name=>readFile('supabase/migrations/'+name,'utf8');
const role=async(admin=false)=>db.exec(`set role authenticated;set app.uid='${owner}';set app.admin='${admin}';`);
try {
  await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;
    create table auth.users(id uuid primary key,email text,phone text,email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.uid',true),'')::uuid$$;
    create function public.is_admin() returns boolean language sql stable as $$select coalesce(current_setting('app.admin',true),'false')='true'$$;
    create function public.account_mfa_allowed() returns boolean language sql stable as $$select coalesce(current_setting('app.mfa',true),'true')='true'$$;
    create table profiles(id uuid primary key,role text,nome text,telefone text,email text);
    create table pedidos(id uuid primary key,user_id uuid,status text,status_pagamento text,id_pagamento_mp text);
    create table pedido_alteracoes(id uuid primary key,user_id uuid,novo_pedido_id uuid);
    create table produtos(id uuid default gen_random_uuid(),code text primary key,name text,price numeric,estoque int,is_deleted boolean default false);
    grant usage on schema public,auth to authenticated,service_role;
  `);
  for(const name of ['202611010001_customer_email_outbox.sql','202611040004_support_tickets.sql','202611040005_join_interests.sql','202610090001_affiliate_pricing.sql','202611280001_contact_notifications.sql','202611280002_global_consultor_prices.sql','202611280003_order_notification_kinds.sql'])await db.exec(await read(name));
  await db.query('insert into auth.users values($1,$2,null,null),($3,$4,null,null)',[owner,'owner@example.test',other,'other@example.test']);
  await db.query('insert into profiles(id,role,nome) values($1,$2,$3)',[owner,'cliente','Pessoa de teste']);
  await role();
  const submit=()=>db.query("select submit_join_interest('Pessoa de teste','81999999999','owner@example.test','consumo',true) as id");
  const interest=(await submit()).rows[0].id;await submit();
  assert.equal((await db.query('select * from admin_notifications')).rows.length,0);
  await db.exec('reset role');
  await db.query('select ensure_interest_notification($1,$2)',[owner,interest]); await db.query('select ensure_interest_notification($1,$2)',[owner,interest]);
  assert.equal((await db.query('select * from customer_email_outbox')).rows.length,2);
  assert.equal((await db.query('select * from admin_notifications')).rows.length,1);
  assert.equal((await db.query('select * from claim_customer_email()')).rows.length,0,'Older published worker cannot claim new interest/store events');
  await role(true);await db.query("select admin_set_join_interest_status($1,'contacted')",[interest]);
  await db.exec('reset role');assert.equal((await db.query('select * from customer_email_outbox')).rows.length,2,'Admin contact status does not create duplicate emails');
  await role();await db.query('select open_support_ticket($1,$2,$3)',[ticket,'Ajuda de teste','Mensagem suficiente para o atendimento.']);
  await db.query('select open_support_ticket($1,$2,$3)',[ticket,'Ajuda de teste','Mensagem suficiente para o atendimento.']);
  await assert.rejects(db.query("select admin_read_notification($1)",[ticket]),/ADMIN_REQUIRED/);
  await role(true);await db.query("select respond_support_ticket($1,'Resposta de teste','respondido')",[ticket]);await db.query("select respond_support_ticket($1,'Resposta de teste','respondido')",[ticket]);
  await db.exec('reset role');
  assert.equal((await db.query('select * from customer_email_outbox')).rows.length,6);
  assert.equal((await db.query('select * from admin_notifications')).rows.length,3);
  const notice=(await db.query('select id from admin_notifications limit 1')).rows[0].id;
  await role(true);await db.query('select admin_read_notification($1)',[notice]);await db.exec("set app.mfa='false';");await assert.rejects(db.query('select admin_read_notification($1)',[notice]),/ADMIN_REQUIRED/);await db.exec("reset role;set app.mfa='true';");
  assert.equal((await db.query('select * from admin_notifications where read_at is not null')).rows.length,1);
  assert.equal((await db.query("select has_function_privilege('authenticated','claim_contact_email(uuid,uuid,text)','EXECUTE') as allowed")).rows[0].allowed,false);
  await db.exec("insert into produtos(code,name,price,estoque) values('QA','Produto',100,9999)");
  await db.query('insert into affiliate_access(user_id,enabled) values($1,true),($2,true)',[owner,other]);
  await db.exec("insert into affiliate_prices values('QA',50)");await db.query("insert into customer_prices values($1,'QA',25)",[owner]);
  for(const who of [owner,other])assert.equal((await db.query('select resolve_customer_prices($1) as price',[who])).rows[0].price.prices.QA,50,'All enabled accounts use the same approved table');
  await role(true);await assert.rejects(db.query("select admin_set_pricing('customer',$1,'QA',20)",[owner]),/Invalid action/);await db.exec('reset role');
  assert.equal((await db.query('select * from customer_prices')).rows.length,1,'Old exception retained only as history');

  // Exercise real paid-order triggers after installing contact notifications: a
  // missing notice kind must never roll back payment or purchase-change writes.
  const order='10000000-0000-0000-0000-000000000004';
  await db.query("insert into pedidos(id,user_id,status,status_pagamento) values($1,$2,'preparando','pending')",[order,owner]);
  await db.query("update pedidos set status_pagamento='approved' where id=$1",[order]);
  const change='10000000-0000-0000-0000-000000000005';
  await db.query('insert into pedido_alteracoes(id,user_id) values($1,$2)',[change,owner]);
  await db.query('update pedido_alteracoes set novo_pedido_id=$1 where id=$2',[order,change]);
  for(const kind of ['payment_approved','order_changed']) {
    assert.equal((await db.query('select * from admin_notifications where kind=$1',[kind])).rows.length,1,'Order notice persists without rejecting the original event');
    assert.equal((await db.query("select * from customer_email_outbox where event=$1 and audience='store'",[kind])).rows.length,1);
  }

  const messages=[];let fail=false;
  const adapter={
    auth:{admin:{getUserById:async()=>({data:{user:{email:'owner@example.test',email_confirmed_at:'2026-11-28'}}})}},
    rpc:async(name,args)=>({data:(await db.query('select * from claim_contact_email($1,$2,$3)',[args.p_owner,args.p_reference,args.p_kind])).rows,error:null}),
    from(table){const filters=[];let values;const q={eq(k,v){filters.push([k,v]);return q;},update(v){values=v;return q;},select(){if(!values)return q;const keys=Object.keys(values);return db.query(`update customer_email_outbox set ${keys.map((k,i)=>k+'=$'+(i+1)).join(',')} where id=$${keys.length+1} and lease=$${keys.length+2} and state=$${keys.length+3} returning id`,[...Object.values(values),...filters.map(([,v])=>v)]).then(r=>({data:r.rows,error:null}));},async maybeSingle(){assert.ok(['support_tickets','join_interests','profiles'].includes(table));return {data:(await db.query(`select * from ${table} where id=$1`,[filters[0][1]])).rows[0],error:null};}};return q;}
  };
  const modules={};
  async function load(path){const out=ts.transpileModule(await readFile(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const exports={};vm.runInNewContext(out,{exports,URL,Date,process:{env:{CUSTOMER_EMAIL_ENABLED:'true',NEXT_PUBLIC_SUPABASE_URL:'https://db.invalid',SUPABASE_SERVICE_ROLE_KEY:'fake',SMTP_USER:'store@example.test',SMTP_APP_PASSWORD:'fake',NEXT_PUBLIC_SITE_URL:'https://loja.example'}},require(name){if(name==='@supabase/supabase-js')return{createClient:()=>adapter};if(name==='nodemailer')return{default:{createTransport:()=>({async sendMail(mail){if(fail)throw Error('SMTP unavailable');messages.push(mail);return{accepted:[mail.to]};},close(){}})}};if(name.includes('customer-email-delivery'))return modules.delivery;if(name.includes('customer-email'))return modules.email;throw Error(name);}});return exports;}
  modules.email=await load('lib/customer-email.ts');modules.delivery=await load('lib/customer-email-delivery.ts');const worker=await load('netlify/functions/customer-emails.ts');
  for(const target of [{owner,reference:interest,kind:'interest'},{owner,reference:ticket,kind:'support'}])for(let i=0;i<4;i++)await worker.deliverOneCustomerEmail(target);
  assert.equal(messages.length,6);assert.equal(messages.filter(x=>x.to==='store@example.test').length,3);assert.equal(messages.filter(x=>x.to==='owner@example.test').length,3);
  assert.ok(messages.filter(x=>x.to==='store@example.test').every(x=>x.text.includes('/admin/')));
  assert.equal((await db.query("select count(*)::int as n from customer_email_outbox where state='sent'")).rows[0].n,6);
  await db.query("update customer_email_outbox set state='pending',available_at=now(),attempts=0 where id=(select id from customer_email_outbox where join_interest_id=$1 and audience='customer' limit 1)",[interest]);fail=true;
  await worker.deliverOneCustomerEmail({owner,reference:interest,kind:'interest'});
  const retry=(await db.query("select state,error_code,attempts from customer_email_outbox where state='pending' and join_interest_id=$1",[interest])).rows[0];assert.equal(retry.error_code,'DELIVERY_FAILED');assert.equal(retry.attempts,1);
  console.log('PASS: contact triggers, dual recipients, deduplication, RLS/MFA, read state, scoped claims, old-worker compatibility, actual worker delivery/retry, uniform benefit prices and preserved history. Local transport only; no real email sent.');
}catch(error){console.error('CONTACT_CHECK_FAILED',error.code||'',error.message.slice(0,300),error.where||'');process.exitCode=1;}finally{await db.close()}
