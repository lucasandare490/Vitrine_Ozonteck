import assert from 'node:assert/strict';
import test from 'node:test';
import { createComponentHarness, elements, flushAsync } from './component-test-harness.mjs';
const text=tree=>typeof tree==='string'?tree:Array.isArray(tree)?tree.map(text).join(' '):tree&&typeof tree==='object'?text(tree.props?.children):'';
function security(){
  const requests=[],local=[];let finish;
  const harness=createComponentHarness('components/AccountSecurity.tsx',{
    navigator:{userAgent:'Example browser'},window:{location:{assign:href=>local.push(href)}},
    supabase:{auth:{getSession:async()=>({data:{session:{user:{id:'owner'}}}}),mfa:{listFactors:async()=>({data:{totp:[]}})},signOut:args=>{requests.push(args);return new Promise(done=>{finish=done;});}},rpc:async()=>({data:true,error:null})},
    imports:{'next/image':{default:'img',__esModule:true},'lucide-react':{Monitor:'svg',ShieldCheck:'svg'},'@/lib/authenticator-qr':{encodeAuthenticatorQr:()=>''},'@/lib/cart-session':{signOutWithCart:async scope=>local.push(scope)},'@/lib/account-device':{accountDeviceLabel:()=> 'Chrome • Windows'}},
  });
  const render=()=>harness.render();render();harness.flushTimeouts();
  return{harness,render,requests,local,resolve:value=>finish(value)};
}
test('sessions: ending other sessions requires confirmation, calls provider scope others once, and preserves this browser',async()=>{
  const m=security();await flushAsync();
  elements(m.render(),'button').find(n=>text(n)==='Encerrar outras sessões').props.onClick();
  assert.equal(m.requests.length,0);
  const confirm=elements(m.render(),'button').find(n=>text(n)==='Confirmar encerramento').props.onClick;
  confirm();confirm();assert.equal(m.requests.length,1);assert.equal(m.requests[0].scope,'others');
  m.resolve({error:null});await flushAsync();assert.equal(m.local.length,0);assert.match(text(m.render()),/Este navegador continua conectado/);m.harness.unmount();
});
test('sessions: a provider error cannot be displayed as successful revocation',async()=>{
  const m=security();await flushAsync();elements(m.render(),'button').find(n=>text(n)==='Encerrar outras sessões').props.onClick();
  elements(m.render(),'button').find(n=>text(n)==='Confirmar encerramento').props.onClick();m.resolve({error:Error('offline')});await flushAsync();
  assert.ok(elements(m.render()).some(n=>n.props?.role==='alert'));assert.doesNotMatch(text(m.render()),/foram encerradas/);assert.equal(m.local.length,0);m.harness.unmount();
});
test('sessions: leaving this device uses local sign-out and the login destination',async()=>{
  const m=security();await flushAsync();elements(m.render(),'button').find(n=>text(n)==='Sair deste dispositivo').props.onClick();await flushAsync();assert.deepEqual(m.local,['local','/login']);m.harness.unmount();
});
test('suggestions: product photos and prices share the same result links on desktop and mobile',async()=>{
  const query={select(columns){assert.match(columns,/image_url/);return query;},eq(){return query;},order:async()=>({data:[{code:'QA',name:'Produto',category:'Cuidados',price:100,image_url:'/produto.png'}],error:null})};
  const harness=createComponentHarness('components/SearchSuggestions.tsx',{supabase:{from:()=>query},imports:{'next/image':{default:'img',__esModule:true},'@/lib/catalog-availability':{isRetiredProduct:()=>false},'@/lib/products':{isHiddenTestProduct:()=>false,productPath:code=>'/produto/'+code},'@/components/StorePricing':{StorePrice:'price'}}});
  const render=()=>harness.render({query:'Produto',onSelect(){}});render();await flushAsync();
  const image=elements(render(),'img')[0];assert.equal(image.props.src,'/produto.png');assert.equal(image.props.alt,'');assert.equal(elements(render(),'a')[0].props.href,'/produto/QA');harness.unmount();
});

test('order audit: read failure disables sales summaries, exposes retry and recovers from the source',async()=>{
  let fail=true;
  const reads=[];
  const harness=createComponentHarness('app/admin/pedidos/page.tsx',{
    supabase:{from:table=>{reads.push(table);return{};}},
    window:{location:{search:''}},
    imports:{
      'lucide-react':new Proxy({},{get:()=> 'svg'}),
      '@/components/AppDialog':{default:'dialog',__esModule:true},
      '@/components/ProductReviewModeration':{default:'product-reviews',__esModule:true},
      '@/components/StoreReviewModeration':{default:'store-reviews',__esModule:true},
      '@/components/AdminOrderContact':{default:'order-contact',__esModule:true},
      '@/components/AdminOrderSummary':{default:'order-summary',__esModule:true},
      '@/components/AdminOrderChanges':{default:'order-changes',__esModule:true},
      '@/lib/order-contact':{orderAddressText:()=>''},
      '@/lib/confirmed-sale':{matchesAuditFilter:()=>true,needsPaymentReview:()=>false},
      '@/lib/load-all-rows':{loadAllRows:async()=>fail?{data:null,error:Error('offline')}:{data:[],error:null}},
    },
  });
  harness.render();harness.flushTimeouts();await flushAsync();
  let tree=harness.render();
  assert.equal(elements(tree,'order-summary').length,1,'Only one summary is rendered');
  assert.equal(elements(tree,'order-summary')[0].props.ready,false,'An unavailable snapshot is not shown as zero confirmed sales');
  assert.match(text(tree),/Não foi possível atualizar/);
  fail=false;await elements(tree,'button').find(n=>text(n)==='Conferir novamente').props.onClick();await flushAsync();
  tree=harness.render();assert.equal(elements(tree,'order-summary')[0].props.ready,true);
  assert.doesNotMatch(text(tree),/Não foi possível atualizar/);assert.match(text(tree),/Nenhum pedido neste filtro/);
  harness.unmount();assert.equal(reads.length,0,'Network reads are replaced only in this isolated component test');
});
