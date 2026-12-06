import assert from 'node:assert/strict';
import test from 'node:test';
import { createComponentHarness, elements, flushAsync } from './component-test-harness.mjs';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
const text=tree=>typeof tree==='string'?tree:Array.isArray(tree)?tree.map(text).join(' '):tree&&typeof tree==='object'?text(tree.props?.children):'';
const nodeRequire=createRequire(import.meta.url);
test('pricing starts once for the initial session and rejects stale prices after account changes', async () => {
  const requests = [];
  let authChanged;
  const harness = createComponentHarness('components/StorePricing.tsx', {
    entry: 'StorePricing',
    document: { visibilityState: 'visible' },
    supabase: {
      auth: { onAuthStateChange(callback) {
        authChanged = callback;
        return { data: { subscription: { unsubscribe() {} } } };
      } },
      rpc(name) {
        assert.equal(name, 'my_store_prices');
        return new Promise(resolve => requests.push(resolve));
      },
    },
    imports: { '@/lib/products': {}, '@/lib/benefit-price': {} },
  });
  const current = () => harness.render().props.value;
  const result = (enabled, price) => ({ data: { enabled, prices: { QA: price } }, error: null });
  current();
  harness.dispatchWindowEvent('focus');
  assert.equal(requests.length, 0);
  authChanged('INITIAL_SESSION', null);
  harness.flushTimeouts();
  assert.equal(requests.length, 1);
  requests[0](result(false, 100));
  await flushAsync();
  assert.equal(current().prices.QA, 100);
  const session = { user: { id: 'consultant' } };
  authChanged('SIGNED_IN', session);
  authChanged('TOKEN_REFRESHED', session);
  assert.equal(current().ready, false);
  harness.flushTimeouts();
  assert.equal(requests.length, 2);
  requests[1](result(true, 50));
  await flushAsync();
  assert.equal(current().prices.QA, 50);
  harness.emitStoreUpdate('pricing');
  authChanged('SIGNED_OUT', null);
  assert.equal(current().prices.QA, undefined);
  harness.flushTimeouts();
  requests[3](result(false, 100));
  requests[2](result(true, 50));
  await flushAsync();
  assert.equal(current().enabled, false);
  assert.equal(current().prices.QA, 100);
  harness.unmount();
});
function pricePresentation(state) {
  const load=(path,imports)=>{
    const exports={};
    const code=ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText;
    runInNewContext(code,{exports,require:name=>name==='react/jsx-runtime'?nodeRequire(name):imports[name]});
    return exports;
  };
  const benefit=load('lib/benefit-price.ts',{});
  const prices=load('components/StorePricing.tsx',{
    react:{createContext:()=>({}),useContext:()=>state},'@/lib/supabase':{},
    '@/lib/products':{formatPrice:value=>`R$ ${value.toFixed(2)}`},'@/lib/benefit-price':benefit,
  });
  return prices.StorePrice({code:'QA',price:100});
}
for(const enabled of [false,true])test(`price presentation: ${enabled?'active benefit with equal price':'benefit off'} keeps common price black without a false discount`,()=>{
  const tree=pricePresentation({prices:{QA:100},enabled,ready:true,error:false});
  assert.equal(elements(tree,'s').length,0);assert.match(text(tree),/R\$ 100.00/);
  const value = elements(tree, 'span').find(node => text(node) === 'R$ 100.00' && node.props.className?.split(' ').includes('store-price-value'));
  assert.match(value?.props.className ?? '', /\btext-slate-900\b/);
  assert.doesNotMatch(text(tree),/%|benefício aplicado/);
});
test('price presentation: a real enabled benefit strikes the common price above the green reduced price with its percentage',()=>{
  const tree=pricePresentation({prices:{QA:50},enabled:true,ready:true,error:false});
  assert.match(text(elements(tree,'s')[0]),/R\$ 100.00/);assert.match(text(tree),/−50%/);
  const discounted=elements(tree,'span').find(n=>text(n)==='R$ 50.00');assert.match(discounted.props.className,/text-emerald-700/);
  assert.ok(elements(tree,'s').length===1);
});
function security(){
  const requests=[],local=[];let finish;
  const harness=createComponentHarness('components/AccountSecurity.tsx',{
    navigator:{userAgent:'Example browser'},window:{location:{assign:href=>local.push(href)}},
    supabase:{auth:{getSession:async()=>({data:{session:{user:{id:'owner'}}}}),mfa:{listFactors:async()=>({data:{totp:[]}})},signOut:args=>{requests.push(args);return new Promise(done=>{finish=done;});}},rpc:async()=>({data:true,error:null})},
    imports:{'@/components/AccountSessions':{default:'sessions',__esModule:true},'next/image':{default:'img',__esModule:true},'lucide-react':{Monitor:'svg',ShieldCheck:'svg'},'@/lib/authenticator-qr':{encodeAuthenticatorQr:()=>''},'@/lib/cart-session':{signOutWithCart:async scope=>local.push(scope)},'@/lib/account-device':{accountDeviceLabel:()=> 'Chrome • Windows'}},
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
      'next/navigation':{useSearchParams:()=>new URLSearchParams()},
      '@/lib/admin-notification-navigation':{useNotificationArrival:()=>({readError:false})},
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
