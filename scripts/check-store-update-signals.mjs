import assert from 'node:assert/strict';
import { createContactDatabase, asCaller, owner, other, ticket, readMigration } from '../tests/helpers/contact-email-harness.mjs';
const db=await createContactDatabase();
try {
  await db.exec('create table categorias(id uuid primary key,name text);create table admin_reminders(id uuid primary key,title text);create table avaliacoes(id uuid primary key,user_id uuid);create table avaliacoes_produtos(id uuid primary key,user_id uuid,publicado boolean);create publication supabase_realtime for table produtos;');
  await db.exec(await readMigration('202612010001_store_update_signals.sql'));
  assert.equal((await db.query("select count(*)::int as n from pg_trigger where tgname='store_signal'")).rows[0].n,14);
  assert.deepEqual((await db.query("select tablename from pg_publication_tables where pubname='supabase_realtime' order by tablename")).rows.map(r=>r.tablename),['produtos','store_update_signals']);
  await asCaller(db,()=>db.query('select open_support_ticket($1,$2,$3)',[ticket,'Solicitação de teste','Mensagem de teste de sincronização.']));
  await asCaller(db,async()=>{
    const signals=(await db.query('select audience,topic,user_id from store_update_signals')).rows;
    assert.ok(signals.some(r=>r.topic==='support'&&r.user_id===owner));assert.ok(signals.every(r=>r.audience==='account'&&r.user_id===owner));
    await assert.rejects(db.query("select emit_store_update('public','pricing')"),/permission denied/);
    await assert.rejects(db.query("insert into store_update_signals(audience,topic) values('public','catalog')"),/permission denied/);
  });
  await asCaller(db,async()=>{assert.equal((await db.query('select * from store_update_signals')).rows.length,0);},{user:other});
  await asCaller(db,()=>db.query('select respond_support_ticket($1,$2,$3)',[ticket,'Resposta de teste publicada','resolvido']),{admin:true});
  await asCaller(db,async()=>{
    const rows=(await db.query('select audience,topic,revision from store_update_signals')).rows;
    assert.ok(rows.some(r=>r.audience==='admin'&&r.topic==='notifications'));assert.ok(rows.some(r=>r.topic==='support'&&Number(r.revision)>=2));
  },{admin:true});
  await asCaller(db,async()=>assert.equal((await db.query('select * from store_update_signals')).rows.length,0),{admin:true,mfa:false});
  await db.query('insert into produtos(code,name,price,estoque) values($1,$2,100,9999)',['SYNC','Produto teste']);
  await db.query('insert into affiliate_access values($1,true,now())',[other]);
  await db.query("insert into affiliate_prices values('SYNC',50)");
  await db.exec('set role anon');
  assert.deepEqual((await db.query('select topic from store_update_signals order by topic')).rows.map(r=>r.topic),['catalog','pricing']);
  await db.exec('reset role');
  await asCaller(db,async()=>{
    const rows=(await db.query('select * from store_update_signals')).rows;
    assert.ok(rows.some(r=>r.topic==='pricing'&&r.user_id===other));assert.ok(rows.every(r=>r.audience==='public'||r.user_id===other));
    assert.ok(rows.every(r=>Object.keys(r).sort().join(',')==='audience,id,revision,topic,updated_at,user_id'));
  },{user:other});
  assert.deepEqual((await db.query('select event,audience from customer_email_outbox where support_id=$1 order by event,audience',[ticket])).rows,
    ['support_received','support_updated'].flatMap(event=>['customer','store'].map(audience=>({event,audience}))));
  await db.query('delete from support_tickets where id=$1',[ticket]);
  assert.ok(Number((await db.query("select revision from store_update_signals where audience='account' and topic='support' and user_id=$1",[owner])).rows[0].revision)>=3);
  assert.equal((await db.query("select has_table_privilege('authenticated','affiliate_prices','select') as allowed")).rows[0].allowed,false);
  await db.query('insert into avaliacoes_produtos values(gen_random_uuid(),$1,true)',[owner]);
  await db.exec('set role anon');assert.ok((await db.query('select topic from store_update_signals')).rows.some(r=>r.topic==='reviews'));await db.exec('reset role');
  console.log('PASS: 14 source triggers; signal-only publication; owner/admin/MFA/guest isolation; no forged signals; both reply emails preserved; deletes invalidate; pricing stays private; public review invalidation.');
} finally {await db.close();}
