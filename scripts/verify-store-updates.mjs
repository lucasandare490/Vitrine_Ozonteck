// Read-only by default. --probe emits one content-free public invalidation.
import pg from 'pg';
import {createClient} from '@supabase/supabase-js';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import nextEnv from '@next/env';
nextEnv.loadEnvConfig(process.cwd());
const db=new pg.Client({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:15000});
const sdk=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
let channel;
try {
  await db.connect();
  const migration='202612010001_store_update_signals.sql';
  const hash=createHash('sha256').update(await readFile('supabase/migrations/'+migration)).digest('hex');
  const ledger=(await db.query('select sha256 from continuity_migrations where name=$1',[migration])).rows[0];
  assert.equal(ledger?.sha256,hash);
  const tables=(await db.query("select tablename from pg_publication_tables where pubname='supabase_realtime' order by tablename")).rows.map(row=>row.tablename);
  assert.deepEqual(tables,['produtos','store_update_signals']);
  const triggerCount=(await db.query("select count(*)::int as n from pg_trigger where tgname='store_signal'")).rows[0].n;
  assert.equal(triggerCount,14);
  const acl=(await db.query("select c.relrowsecurity as rls,has_table_privilege('anon','public.store_update_signals','insert') as anonymous_write,has_table_privilege('authenticated','public.store_update_signals','update') as authenticated_write,has_function_privilege('anon','public.emit_store_update(text,text,uuid)','execute') as anonymous_emit,has_function_privilege('authenticated','public.emit_store_update(text,text,uuid)','execute') as authenticated_emit from pg_class c where c.oid='public.store_update_signals'::regclass")).rows[0];
  assert.deepEqual(acl,{rls:true,anonymous_write:false,authenticated_write:false,anonymous_emit:false,authenticated_emit:false});
  let probe=null;
  if(process.argv.includes('--probe')) {
    let ready,received;const joined=new Promise(resolve=>{ready=resolve;}),signal=new Promise(resolve=>{received=resolve;});
    let start=0;const statuses=[],system=[];
    channel=sdk.channel('release-signals-probe-'+Date.now())
      .on('system',{},event=>{system.push({status:event.status,extension:event.extension,message:event.message});})
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'store_update_signals'},event=>{if(event.new.audience==='public'&&event.new.topic==='catalog')received(Date.now()-start);})
      .on('postgres_changes',{event:'UPDATE',schema:'public',table:'store_update_signals'},event=>{if(event.new.audience==='public'&&event.new.topic==='catalog')received(Date.now()-start);})
      .subscribe(status=>{statuses.push(status);if(status==='SUBSCRIBED')ready();});
    async function bounded(promise,label) {
      let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(label)),15000);})]);}finally{clearTimeout(timer);}
    }
    await bounded(joined,'REALTIME_NOT_CONNECTED');start=Date.now();
    const subscriptionCount=(await db.query("select count(*)::int as count from realtime.subscription where entity='public.store_update_signals'::regclass")).rows[0].count;
    console.log(JSON.stringify({phase:'joined',subscriptionCount,statuses,system}));
    await db.query("select public.emit_store_update('public','catalog')");
    const latencyMs=await bounded(signal,'REALTIME_SIGNAL_MISSING');
    probe={anonymousSocketReceived:true,topic:'catalog',latencyMs,sourceRecordsChanged:false};
  }
  const result={observedAt:new Date().toISOString(),migration,checksumVerified:true,triggerCount,publicationTables:tables,acl,probe};
  await writeFile('docs/verificacao-sincronizacao-2026-12-01.json',JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify(result));
}finally{if(channel)await sdk.removeChannel(channel);sdk.realtime.disconnect();await sdk.auth.stopAutoRefresh();await db.end();}
