// Active November products. Default is a read-only plan; --apply only inserts.
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import pg from 'pg';
import { createClient } from '@supabase/supabase-js';
import { novemberLaunchProducts } from '../lib/product-november-launch.ts';

const applying = process.argv.includes('--apply');
const assets = applying || process.argv.includes('--assets');
const source = JSON.parse(await readFile('docs/produtos-a-confirmar-escritorio-2026-11-27.json', 'utf8'));
const hash = (value: string | Uint8Array) => createHash('sha256').update(value).digest('hex');
const quote = (value: string) => `'${value.replaceAll("'", "''")}'`;
const storage = applying ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } }) : null;
await mkdir('tmp/november-products', { recursive: true });
const rows = [];
for (const p of novemberLaunchProducts) {
  const original = source.products.find((item: { officialCode: string }) => item.officialCode === p.officialCode);
  if (!original || original.ean !== p.ean) throw new Error(`SOURCE_IDENTITY_MISMATCH:${p.code}`);
  const price = original.userAuthorizedPublicPrice ?? original.officeCatalogPrice;
  const consultant = original.userAuthorizedAffiliatePrice ?? original.officeAuthenticatedPrice ?? null;
  if (!Number.isFinite(price) || price <= 0 || (consultant !== null && (!Number.isFinite(consultant) || consultant <= 0 || consultant > price))) throw new Error(`INVALID_PRICE:${p.code}`);
  let imageUrl = `/produtos/${p.image}`;
  let imageHash: string | null = null;
  if (assets) {
    const imagePath = `public/produtos/${p.image}`;
    let bytes: Buffer;
    try { await access(imagePath); bytes = await readFile(imagePath); }
    catch {
      if (new URL(original.sourceImage).hostname !== 'new-cdn-ozonteck.s3.amazonaws.com') throw new Error('UNEXPECTED_IMAGE_SOURCE');
      const response = await fetch(original.sourceImage, { signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error(`IMAGE_DOWNLOAD_FAILED:${p.code}:${response.status}`);
      bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > 8 * 1024 * 1024) throw new Error('IMAGE_TOO_LARGE');
      await writeFile(imagePath, bytes);
    }
    if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') throw new Error(`INVALID_WEBP:${p.code}`);
    imageHash = hash(bytes);
    if (storage) {
      const key = `catalogo-2026-11/${imageHash.slice(0, 16)}-${p.image}`;
      const upload = await storage.storage.from('produtos').upload(key, bytes, { contentType: 'image/webp', upsert: false, cacheControl: '31536000' });
      if (upload.error && upload.error.statusCode !== '409') throw new Error(`IMAGE_UPLOAD_FAILED:${p.code}:${upload.error.statusCode}`);
      imageUrl = storage.storage.from('produtos').getPublicUrl(key).data.publicUrl;
      const published = await fetch(imageUrl, { signal: AbortSignal.timeout(15000) });
      if (!published.ok || hash(Buffer.from(await published.arrayBuffer())) !== imageHash) throw new Error(`IMAGE_VERIFICATION_FAILED:${p.code}`);
    }
  }
  const description = [p.summary, ...p.sections.map(s => `${s.title}:\n${s.items.join('\n')}`), `Código original: ${p.officialCode}. EAN: ${p.ean}.`].join('\n\n');
  rows.push({ code: p.code, name: p.name, category: p.category, price, consultant, imageUrl, imageHash, description });
}

const values = rows.map(p => `(${[p.code, p.name, p.category].map(quote).join(',')},${p.price},${p.consultant ?? 'null'},${quote(p.imageUrl)},${quote(p.description)})`).join(',\n');
const sql = `-- Authorized by Lucas, 2026-11-30. Insert active November identities only; never update existing products.
set local lock_timeout='5s';
lock table public.produtos, public.affiliate_prices in share row exclusive mode;
create temporary table launch_november(code text primary key,name text,category text,price numeric,consultant numeric,image_url text,description text) on commit drop;
insert into launch_november values ${values};
do $$ begin
 if exists(select 1 from launch_november n where not exists(select 1 from public.categorias c where c.name=n.category)) then raise exception 'LAUNCH_CATEGORY_MISSING'; end if;
 if exists(select 1 from launch_november n join public.produtos p on p.code=n.code where p.name is distinct from n.name or p.category is distinct from n.category or p.is_deleted) then raise exception 'LAUNCH_CODE_COLLISION'; end if;
 if exists(select 1 from launch_november n join public.produtos p on lower(btrim(p.name))=lower(btrim(n.name)) where p.code<>n.code) then raise exception 'LAUNCH_NAME_COLLISION'; end if;
end $$;
insert into public.produtos(code,name,category,price,estoque,image_url,description,is_deleted)
 select code,name,category,price,9999,image_url,description,false from launch_november
 on conflict(code) do nothing;
insert into public.affiliate_prices(product_code,price)
 select n.code,n.consultant from launch_november n where n.consultant is not null
 and not exists(select 1 from public.affiliate_prices a where a.product_code=n.code);
`;
await writeFile('tmp/november-products/registro.sql', `begin;\n${sql}\ncommit;\n`);
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 15000 });
try {
  await client.connect();
  const codes = rows.map(p => p.code);
  const existing = (await client.query('select code,name,is_deleted from public.produtos where code=any($1)', [codes])).rows;
  if (!applying) {
    console.log(JSON.stringify({ mode: 'plan', rows: rows.map(p => ({ code: p.code, name: p.name, category: p.category, price: p.price, consultant: p.consultant, imageUrl: p.imageUrl, imageHash: p.imageHash })), existing }));
  } else {
    await client.query('begin');
    try {
      await client.query('select pg_advisory_xact_lock(20261130)');
      await client.query("set local lock_timeout='5s'; set local statement_timeout='30s'");
      await client.query('lock table public.produtos,public.affiliate_prices in share row exclusive mode');
      const snapshot = async () => JSON.stringify({
        products: (await client.query('select to_jsonb(p) as item from public.produtos p where not(code=any($1)) order by code', [codes])).rows,
        prices: (await client.query('select to_jsonb(a) as item from public.affiliate_prices a where not(product_code=any($1)) order by product_code', [codes])).rows,
      });
      const before = hash(await snapshot());
      await client.query(sql);
      const after = hash(await snapshot());
      if (before !== after) throw new Error('EXISTING_CATALOG_CHANGED');
      const registered = (await client.query('select p.code,p.name,p.price,p.estoque,p.is_deleted,p.image_url,a.price as consultant from public.produtos p left join public.affiliate_prices a on a.product_code=p.code where p.code=any($1) order by p.code', [codes])).rows;
      if (registered.length !== rows.length || registered.some(p => p.is_deleted)) throw new Error('INCOMPLETE_REGISTRATION');
      for (const p of registered) {
        const expected = rows.find(row => row.code === p.code)!;
        if (Number(p.price) !== expected.price || p.estoque !== 9999 || p.image_url !== expected.imageUrl
          || (p.consultant === null ? null : Number(p.consultant)) !== expected.consultant) throw new Error('REGISTERED_VALUES_DIFFER');
      }
      await client.query('commit');
      const result = { date: new Date().toISOString(), mode: 'applied', inserted: rows.length - existing.length, existingCatalogUnchanged: before === after, existingCatalogHash: before, registered };
      await writeFile('tmp/november-products/registro.json', JSON.stringify(result, null, 2) + '\n');
      console.log(JSON.stringify(result));
    } catch (error) { await client.query('rollback'); throw error; }
  }
} catch (error) {
  const safeCode = (error as { code?: string }).code;
  console.error(JSON.stringify({ error: safeCode || (error instanceof Error && /^[A-Z_]+(?::[A-Z0-9-]+)*$/.test(error.message) ? error.message : 'REGISTRATION_FAILED') }));
  process.exitCode = 1;
} finally { await client.end(); }
