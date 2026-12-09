import assert from 'node:assert/strict';
import test from 'node:test';
import {createComponentHarness,elements,flushAsync} from './component-test-harness.mjs';
import {paginationModule} from './pagination-test-renderer.mjs';
const content=tree=>typeof tree==='string'?tree:Array.isArray(tree)?tree.map(content).join(' '):tree&&typeof tree==='object'?content(tree.props?.children):'';
const navigationStub={useNotificationArrival:()=>({readError:false})};
for(const signedIn of [false,true])test(`customer email destination ${signedIn?'uses ownership even for an old ticket':'keeps the exact ticket through login'}`,async()=>{
  const filters=[];const target='20000000-0000-0000-0000-000000000010';
  const q={select(){return q;},eq(k,v){filters.push([k,v]);return q;},then(resolve){return Promise.resolve({data:[{id:target,subject:'Old ticket',message:'A response is ready',status:'respondido',response:'Reply',created_at:'2026-11-30'}],error:null}).then(resolve);}};
  const h=createComponentHarness('components/SupportTickets.tsx',{supabase:{auth:{getUser:async()=>({data:{user:signedIn?{id:'owner'}:null},error:null}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},from:()=>q},imports:{'./Pagination':paginationModule,'@/lib/contact-notification':{notifyContact:async()=>''},'next/navigation':{useSearchParams:()=>new URLSearchParams({atendimento:target})},'@/lib/admin-notification-navigation':navigationStub}});
  h.render();h.flushTimeouts();await flushAsync();const tree=h.render();
  if(signedIn){assert.ok(filters.some(([k,v])=>k==='id'&&v===target));assert.ok(filters.some(([k,v])=>k==='user_id'&&v==='owner'));assert.equal(elements(tree,'article')[0].props.id,'notification-source-'+target);}
  else {const login=elements(tree,'a').find(a=>a.props.href.startsWith('/login'));assert.equal(new URL(login.props.href,'https://loja.test').searchParams.get('redirect'),'/suporte?atendimento='+target);}
  h.unmount();
});
test('notice links identify the exact record including paid stock review',()=>{
  const h=createComponentHarness('lib/admin-notification-navigation.ts',{supabase:{},entry:'notificationHref'});
  for(const [kind,path,param] of [['support_received','suporte','atendimento'],['join_received','interessados','interessado'],['payment_stock_review','pedidos','pedido']]){
    const url=new URL(h.render({id:'notice',source_id:'source',kind}),'https://local.test');
    assert.equal(url.pathname,'/admin/'+path);assert.equal(url.searchParams.get(param),'source');assert.equal(url.searchParams.get('aviso'),'notice');
  }
  assert.equal(h.render({id:'n',source_id:'s',kind:'unknown'}),null);h.unmount();
});
test('arrivals acknowledge only a displayed matching record and retain errors for retry',async()=>{
  let ready=false,fail=false;const reads=[],writes=[];
  const q={select(){return q;},eq(k,v){reads.push([k,v]);return q;},in(){return q;},is(){return q;},maybeSingle:async()=>({data:{id:'notice'},error:null})};
  const h=createComponentHarness('lib/admin-notification-navigation.ts',{entry:'useNotificationArrival',supabase:{from:()=>q,rpc:async(n,args)=>{writes.push({n,args});return {error:fail?Error('offline'):null};}},window:{dispatchEvent(){}},document:{getElementById:()=>({scrollIntoView(){},focus(){}})}});
  const render=()=>h.render(['support','source','notice',ready]);
  render();await flushAsync();assert.equal(writes.length,0);
  ready=true;fail=true;render();await flushAsync();assert.equal(writes.length,1);assert.equal(render().readError,true);
  fail=false;render().retryRead();render();await flushAsync();assert.equal(writes.length,2);assert.equal(render().readError,false);
  assert.ok(reads.some(([k,v])=>k==='source_id'&&v==='source'));h.unmount();
});
test('opening a targeted interest ignores the default new filter and reacts to the next notice',async()=>{
  let params=new URLSearchParams('interessado=old&aviso=n1');const queries=[];
  const client={from(){const filters=[];const q={select(){return q;},order(){return q;},range(){return q;},eq(k,v){filters.push([k,v]);return q;},then(resolve){queries.push(filters);return Promise.resolve({data:[{id:params.get('interessado'),name:'Already contacted',status:'contacted',created_at:'2026-11-30',interest:'consumo'}],error:null}).then(resolve);}};return q;}};
  const h=createComponentHarness('app/admin/interessados/page.tsx',{supabase:client,imports:{'@/components/Pagination':paginationModule,'next/navigation':{useSearchParams:()=>params},'@/lib/admin-notification-navigation':navigationStub}});
  h.render();h.flushTimeouts();await flushAsync();assert.match(content(h.render()),/Already contacted/);
  assert.deepEqual(queries[0],[['id','old']]);
  params=new URLSearchParams('interessado=next&aviso=n2');assert.equal(elements(h.render(),'article').length,0,'Old record hidden immediately');
  h.flushTimeouts();await flushAsync();assert.equal(elements(h.render(),'article')[0].props.id,'notification-source-next');h.unmount();
});
test('notice feed makes older unread notices reachable without marking links on click',async()=>{
  const queries=[],writes=[];const client={from(table){const data={table,range:null,unread:false};const q={select(){return q;},eq(){return q;},in(){return q;},order(){return q;},limit(){return q;},is(){data.unread=true;return q;},range(a,b){data.range=[a,b];return q;},then(resolve){queries.push(data);const feed=table==='admin_notifications'&&data.range;return Promise.resolve({data:feed?[{id:'notice',kind:'join_received',source_id:'lead',created_at:'2026-11-30',read_at:null}]:[],count:feed?41:0,error:null}).then(resolve);}};return q;},rpc:async()=>{writes.push(true);return {error:null};}};
  const h=createComponentHarness('components/AdminNotifications.tsx',{supabase:client,document:{addEventListener(){},removeEventListener(){}},imports:{'lucide-react':new Proxy({},{get:()=> 'svg'}),'@/lib/order-status':{getOrderStatus:()=>({label:''})},'./Pagination':paginationModule,'@/lib/admin-notification-navigation':{notificationHref:()=>'/admin/interessados?interessado=lead&aviso=notice'},'./useAdminNotificationSound':{useAdminNotificationSound:()=>({mode:'off',muted:false}),orderSoundKinds:[]}}});
  h.render();await flushAsync();elements(h.render(),'button')[0].props.onClick();h.render();await flushAsync();
  let tree=h.render();elements(tree,'button').find(n=>content(n).includes('Não lidas')).props.onClick();h.render();await flushAsync();
  tree=h.render();elements(tree,'button').find(n=>n.props['aria-label']==='Próxima página').props.onClick();h.render();await flushAsync();
  assert.ok(queries.some(q=>q.range?.[0]===20&&q.unread));assert.equal(writes.length,0);h.unmount();
});
