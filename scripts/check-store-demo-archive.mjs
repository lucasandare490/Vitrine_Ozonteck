import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';

const db = new PGlite();
const id = number => '10000000-0000-0000-0000-' + String(number).padStart(12, '0');
const tables = ['profiles', 'pedidos', 'avaliacoes', 'avaliacoes_produtos', 'support_tickets', 'join_interests', 'admin_reminders', 'admin_notifications'];

try {
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create table public.pedidos(id uuid primary key,user_id uuid,status text,status_pagamento text);
    create table public.avaliacoes(id uuid primary key,pedido_id uuid,user_id uuid,nome_cliente text,
      nota integer,comentario text,created_at timestamptz,publicado boolean);
    create table public.admin_notifications(id uuid primary key,kind text,source_id uuid);
    create table public.customer_email_outbox(user_id uuid,pedido_id uuid,support_id uuid,join_interest_id uuid);
    create table public.produtos(code text primary key,is_deleted boolean);
    insert into public.produtos values ('CAP-SH-OK',false),('CAP-MAS-OK',false),('CAP-PRO-KES',true),('CAP-CO-KES',null),('CAP-SH-MC',false);
  `);
  for (const table of tables) {
    await db.exec(`create table if not exists public.${table}(id uuid primary key);
      alter table public.${table} enable row level security;
      create policy existing_reads on public.${table} for select to authenticated using (true);
      grant select on public.${table} to authenticated,service_role;`);
  }
  const archive = await readFile('supabase/migrations/202612120002_archive_store_demonstrations.sql','utf8');
  const retire = await readFile('supabase/migrations/202612120001_retire_kesen.sql','utf8');
  await db.exec(archive);
  await db.exec(archive);
  await db.exec(retire);
  await db.exec(retire);
  assert.equal((await db.query('select count(*)::int n from produtos where is_deleted')).rows[0].n,4);
  assert.equal((await db.query("select is_deleted from produtos where code='CAP-SH-MC'")).rows[0].is_deleted,false);

  for (const table of tables.filter(table => !['pedidos','avaliacoes','admin_notifications'].includes(table))) {
    await db.query(`insert into public.${table}(id) values ($1),($2)`,[id(1),id(2)]);
  }
  await db.query("insert into pedidos values($1,$3,'entregue','approved'),($2,$3,'entregue','approved')",[id(11),id(12),id(2)]);
  await db.query(`insert into avaliacoes values
    ($1,$4,$6,'Autor Teste',5,'Amostra',now(),true),
    ($2,$5,$6,'Cliente Real',4,'Avaliação real',now(),true),
    ($3,null,$6,'Autor sem compra',5,'Sem vínculo',now(),true)`,[id(21),id(22),id(23),id(11),id(12),id(2)]);
  await db.query("insert into admin_notifications values($1,'support_received',$3),($2,'support_received',$4)",[id(31),id(32),id(1),id(2)]);
  const archivedIds = new Map([['pedidos',id(11)],['avaliacoes',id(21)],['admin_notifications',id(31)]]);
  for (const table of tables) {
    await db.query('insert into archived_demo_records(source_table,source_id,reason) values($1,$2,$3)',
      [table,archivedIds.get(table) ?? id(1),'confirmed demo']);
  }
  await db.query('insert into customer_email_outbox values(null,$1,null,null),(null,$2,null,null)',[id(11),id(12)]);
  await db.query("insert into admin_notifications values($1,'support_updated',$3),($2,'support_updated',$4)",[id(33),id(34),id(1),id(2)]);
  assert.equal((await db.query('select count(*)::int n from customer_email_outbox')).rows[0].n,1);
  assert.equal((await db.query('select count(*)::int n from admin_notifications')).rows[0].n,3);

  await db.exec('grant select on public_reviews to anon; set role anon');
  assert.deepEqual((await db.query('select id from public_reviews')).rows,[{id:id(22)}]);
  await assert.rejects(db.query('select * from archived_demo_records'));
  await db.exec('reset role; set role authenticated');
  for (const table of tables) {
    const hidden = archivedIds.get(table) ?? id(1);
    assert.equal((await db.query(`select id from public.${table} where id=$1`,[hidden])).rows.length,0);
    assert.ok((await db.query(`select id from public.${table}`)).rows.length > 0);
  }
  await db.exec('reset role; set role service_role');
  assert.equal((await db.query('select count(*)::int n from pedidos')).rows[0].n,2);
  await db.exec('reset role; delete from archived_demo_records where source_table in (\'pedidos\',\'avaliacoes\')');
  assert.equal((await db.query('select count(*)::int n from public_reviews')).rows[0].n,2);
  console.log('PASS: archived examples hidden, verified reviews preserved, notices suppressed, provider history retained and restore tested.');
} finally {
  await db.close();
}
