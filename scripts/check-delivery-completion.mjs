import assert from 'node:assert/strict';
import {createContactDatabase,createContactRuntime,openTicket,owner,other,ticket,order} from '../tests/helpers/contact-email-harness.mjs';
const db=await createContactDatabase();
try {
  await db.exec('delete from customer_email_outbox;delete from admin_notifications;');
  await db.query("insert into pedidos(id,user_id,status,status_pagamento) values($1,$2,'revisao_estoque','approved')",[order,owner]);
  const jobs=(await db.query("select event,audience from customer_email_outbox order by audience")).rows;
  assert.equal(jobs.length,2);assert.ok(jobs.every(job=>job.event==='payment_stock_review'));
  assert.equal((await db.query("select count(*)::int as n from admin_notifications where kind='payment_stock_review'")).rows[0].n,1);
  assert.equal((await db.query('select * from claim_customer_email(true)')).rows.length,0,'old worker cannot consume new event');
  await db.query('update auth.users set email_confirmed_at=now() where id=$1',[owner]);
  const runtime=await createContactRuntime(db);
  assert.equal(await runtime.worker.deliverOneCustomerEmail(),'sent');
  assert.match(runtime.messages[0].text,/análise|revisão/);
  assert.equal(await runtime.worker.deliverOneCustomerEmail(),'sent');
  await db.query('update auth.users set email_confirmed_at=null where id=$1',[owner]);
  await openTicket(db);
  let summary=()=>db.query("select * from contact_email_delivery_status($1,$2,'support')",[owner,ticket]).then(r=>r.rows[0]);
  assert.equal((await summary()).status,'queued');
  const unverified=[];
  for(let i=0;i<2;i++)unverified.push(await runtime.worker.deliverOneCustomerEmail({owner,reference:ticket,kind:'support'}));
  assert.deepEqual(unverified.sort(),['sent','skipped'],'Only the store receives mail while the customer is unverified');
  assert.equal((await summary()).status,'failed');
  await db.query("update auth.users set email_confirmed_at=now() where id=$1",[owner]);
  await db.exec("update customer_email_outbox set state='pending',attempts=0,error_code=null where event='support_received'");
  assert.equal(await runtime.worker.deliverOneCustomerEmail({owner,reference:ticket,kind:'support'}),'sent');
  assert.equal((await summary()).status,'partial');
  assert.equal(await runtime.worker.deliverOneCustomerEmail({owner,reference:ticket,kind:'support'}),'sent');
  assert.equal((await summary()).status,'accepted');assert.equal((await summary()).accepted,2);
  await db.exec("update customer_email_outbox set state='skipped' where event='welcome'");
  assert.equal((await db.query("select * from contact_email_delivery_status($1,$2,'support')",[other,ticket])).rows[0].accepted,0);
  // Six attempted contact rows for this owner block another pair, preserving
  // the registration and transactional reserve rather than dropping either.
  await db.query("insert into customer_email_outbox(dedupe_key,user_id,event,state,last_attempt_at,audience) select 'quota-'||n,$1,'join_received','sent',now(),'store' from generate_series(1,4)n",[owner]);
  await db.query("insert into customer_email_outbox(dedupe_key,user_id,event,audience) values('held-contact',$1,'join_received','store')",[owner]);
  assert.equal((await db.query('select * from claim_customer_email_v2()')).rows.length,0);
  assert.equal((await db.query("select state from customer_email_outbox where dedupe_key='held-contact'")).rows[0].state,'pending');
  await db.query("insert into customer_email_outbox(dedupe_key,user_id,pedido_id,event) values('paid-priority',$1,$2,'payment_stock_review')",[owner,order]);
  assert.equal((await db.query('select * from claim_customer_email_v2()')).rows[0].pedido_id,order);
  for(const role of ['anon','authenticated']){
    await db.exec(`set role ${role}`);
    await assert.rejects(db.query('select * from claim_customer_email_v2()'),/permission denied/);
    await db.exec('reset role');
  }
  const broken=await createContactRuntime(db,{SMTP_APP_PASSWORD:''});
  assert.equal(await broken.worker.deliverOneCustomerEmail(),'configuration_pending');
  assert.equal(broken.messages.length,0);
  await db.exec('delete from customer_email_outbox;delete from admin_notifications');
  await db.query("insert into customer_email_outbox(dedupe_key,user_id,support_id,event,attempts) values('last-attempt',$1,$2,'support_received',4)",[owner,ticket]);
  await db.exec("delete from customer_email_outbox where audience='store'");
  runtime.controls.smtp=()=>{throw Error('fake SMTP failure');};
  assert.equal(await runtime.worker.deliverOneCustomerEmail({owner,reference:ticket,kind:'support'}),'failed');
  assert.equal((await db.query("select state,attempts from customer_email_outbox where dedupe_key='last-attempt'")).rows[0].attempts,5);
  await db.exec('delete from customer_email_outbox;delete from admin_notifications');
  await db.query("insert into customer_email_outbox(dedupe_key,user_id,support_id,event) values('uncertain-ack',$1,$2,'support_received')",[owner,ticket]);
  await db.exec("delete from customer_email_outbox where audience='store'");
  runtime.controls.smtp=null;runtime.controls.ackFailure=values=>values.state==='sent';
  assert.equal(await runtime.worker.deliverOneCustomerEmail({owner,reference:ticket,kind:'support'}),'accepted_ack_uncertain');
  assert.equal((await summary()).status,'accepted_ack_uncertain');
  await db.exec('delete from customer_email_outbox;delete from admin_notifications');
  await db.query("insert into customer_email_outbox(dedupe_key,user_id,event,state,last_attempt_at,audience) select 'global-contact-'||n,$1,'join_received','sent',now(),'store' from generate_series(1,40)n",[other]);
  await db.query("insert into customer_email_outbox(dedupe_key,user_id,event,audience) values('global-held',$1,'join_received','store')",[owner]);
  assert.equal((await db.query('select * from claim_customer_email_v2()')).rows.length,0,'40 contact slots reserve capacity for finance');
  await db.query("insert into customer_email_outbox(dedupe_key,user_id,pedido_id,event) values('global-finance',$1,$2,'payment_stock_review')",[owner,order]);
  assert.equal((await db.query('select * from claim_customer_email_v2()')).rows[0].pedido_id,order);
  await db.query("insert into customer_email_outbox(dedupe_key,user_id,event,state,last_attempt_at) select 'global-limit-'||n,$1,'welcome','sent',now() from generate_series(1,59)n",[other]);
  assert.equal((await db.query('select * from claim_customer_email_v2()')).rows.length,0,'100 attempted/sent jobs preserve the shared total cap');
  console.log('PASS: payment review pair/admin notice, old-worker guard, actual worker rendering, dual-recipient states, account quota with retained job, finance priority and private RPCs. Fake SMTP only.');
}catch(error){console.error('DELIVERY_TEST_FAILED',error.code||'',error.message,error.stack?.split('\n').find(line=>line.includes('check-delivery-completion.mjs')));process.exitCode=1;}finally{await db.close();}
