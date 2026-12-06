import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
const sql = await readFile('supabase/manual/20261130_cadastrar_8_produtos.sql', 'utf8');
const db = new PGlite();
try {
  await db.exec(`create table categorias(name text); insert into categorias values ('Cuidados Capilares'),('Nutracêuticos'),('Perfumaria');
    create table produtos(code text primary key,name text,category text,price numeric,estoque integer,image_url text,description text,is_deleted boolean);
    create table affiliate_prices(product_code text primary key references produtos(code),price numeric);
    insert into produtos values ('OLD','Produto preservado','Perfumaria',37.50,6,'old.webp','Texto preservado',false);
    insert into affiliate_prices values('OLD',22.50);`);
  await db.exec(sql);
  assert.equal((await db.query("select count(*)::int as count from produtos where code<>'OLD' and estoque=9999 and not is_deleted")).rows[0].count, 7);
  assert.equal((await db.query("select count(*)::int as count from affiliate_prices where product_code<>'OLD'")).rows[0].count, 7);
  const before = await db.query('select * from produtos order by code');
  await db.exec(sql);
  assert.deepEqual(await db.query('select * from produtos order by code'), before);
  assert.equal((await db.query("select price from produtos where code='OLD'")).rows[0].price, '37.50');
  assert.equal((await db.query("select price from affiliate_prices where product_code='OLD'")).rows[0].price, '22.50');
  await db.exec("update produtos set is_deleted=true where code='CAP-WO3-EQ-300'");
  await assert.rejects(db.exec(sql), /LAUNCH_CODE_COLLISION/);
  await db.exec('rollback');
  assert.equal((await db.query("select is_deleted from produtos where code='CAP-WO3-EQ-300'")).rows[0].is_deleted, true);
  await db.exec("update produtos set is_deleted=false where code='CAP-WO3-EQ-300'; insert into produtos (code,name,category) select 'OTHER',name,category from produtos where code='NUT-VISARIS'");
  await assert.rejects(db.exec(sql), /LAUNCH_NAME_COLLISION/);
  await db.exec('rollback');
  assert.equal((await db.query("select count(*)::int as count from produtos where code='P100-SUPREMO'")).rows[0].count, 0);
  console.log('PASS: seven inserts, seven explicit consultant prices, idempotence, old data preserved, archived code blocked, duplicate name rolled back');
} finally { await db.close(); }
