// Six existing presentations only. Default is read-only. No changes to prices,
// stock, identity, photographs, other products or consultant rules.
import pg from 'pg';
import {createHash} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
import {novemberLaunchProducts} from '../lib/product-november-launch.ts';
import {productVideoLabels20261202 as labels} from '../lib/product-video-labels-20261202.ts';
const applying=process.argv.includes('--apply');
const products=novemberLaunchProducts.filter(p=>labels[p.code]);
const codes=products.map(p=>p.code);
const hash=(data:unknown)=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
const db=new pg.Client({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:15000});
try {
  await db.connect();
  await db.query('begin');
  await db.query("set local lock_timeout='5s';set local statement_timeout='30s'");
  if(applying)await db.query('lock table public.produtos in share row exclusive mode');
  const protectedSnapshot=async()=>hash((await db.query(`select code,case when code=any($1) then to_jsonb(p)-'description' else to_jsonb(p) end as item from public.produtos p order by code`,[codes])).rows);
  const before=await protectedSnapshot();
  const existing=(await db.query('select code,name,is_deleted,description from public.produtos where code=any($1)',[codes])).rows;
  if(existing.length!==6 || products.some(p=>!existing.some(row=>row.code===p.code&&row.name===p.name&&!row.is_deleted)))throw Error('LABEL_IDENTITY_MISMATCH');
  const changes=[];
  for(const product of products){
    const description=[product.summary,...product.sections.map(section=>`${section.title}:\n${section.items.join('\n')}`),`Código original: ${product.officialCode}. EAN: ${product.ean}.`].join('\n\n');
    const old=existing.find(row=>row.code===product.code);
    if(old.description===description)continue;
    changes.push({code:product.code,labelVideo:labels[product.code].file,descriptionHash:hash(description)});
    if(applying){
      const updated=await db.query('update public.produtos set description=$1 where code=$2 and name=$3 and not is_deleted returning code',[description,product.code,product.name]);
      if(updated.rowCount!==1)throw Error('LABEL_WRITE_NOT_CONFIRMED');
      const readback=(await db.query('select description from public.produtos where code=$1',[product.code])).rows[0];
      if(readback.description!==description)throw Error('LABEL_READBACK_MISMATCH');
    }
  }
  if(before!==await protectedSnapshot())throw Error('PROTECTED_CATALOG_CHANGED');
  await db.query(applying?'commit':'rollback');
  const report={date:'2026-12-03',mode:applying?'applied':'plan',changes,protectedCatalogUnchanged:true,source:'Six clearer 4K packaging videos supplied by Lucas in Arquivo.zip on 2026-12-02; individually transcribed visible INCI lists.'};
  if(applying)await writeFile('docs/rotulos-videos-resultado-2026-12-03.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report));
}catch(error){await db.query('rollback').catch(()=>{});console.error('LABEL_UPDATE_FAILED',error instanceof Error&&/^[A-Z_]+$/.test(error.message)?error.message:'CHECK_CONNECTION_OR_PRECONDITIONS');process.exitCode=1;}
finally{await db.end();}

