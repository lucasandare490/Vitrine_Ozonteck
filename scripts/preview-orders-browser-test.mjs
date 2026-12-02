// Loopback-only provider homologation. Never reads .env, shop data or production keys.
import http from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { MercadoPagoConfig, Order } from 'mercadopago';
const env = parseEnv(await readFile('.env.orders-test.local', 'utf8'));
const origin = 'http://127.0.0.1:3458';
const registrationQuality = process.argv.includes('--registration-quality');
const reportPath = registrationQuality ? 'docs/payment-registration-quality-source-2026-12-02.json' : process.argv.includes('--webhook-delivery')
  ? 'docs/payment-webhook-delivery-source-2026-12-02.json'
  : 'docs/payment-browser-provider-2026-12-02.json';
const get = async path => {
  const response = await fetch('https://api.mercadopago.com' + path, {
    headers: { Authorization: 'Bearer ' + env.ORDERS_TEST_ACCESS_TOKEN }, signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('TEST_READ_UNAVAILABLE');
  return response.json();
};
const seller = await get('/users/me');
if (!seller.tags?.includes('test_user') || seller.site_id !== 'MLB'
  || env.ORDERS_TEST_ACCESS_TOKEN.match(/^APP_USR-(\d+)-/)?.[1] !== env.ORDERS_TEST_APPLICATION_ID) throw new Error('VERIFIED_TEST_ACCOUNT_REQUIRED');
const ts = createRequire(import.meta.url)('typescript');
const compile = async file => {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(await readFile(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, { exports, URL, Date });
  return exports;
};
const { buildOrdersRequest, normalizeOrdersResponse } = await compile('lib/server/mercado-pago-orders.ts');
const { createOrderResponse } = await compile('lib/server/orders-creation.ts');
const client = new Order(new MercadoPagoConfig({ accessToken: env.ORDERS_TEST_ACCESS_TOKEN, options: { timeout: 15000 } }));
let attempted = false;
const page = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Homologação isolada Ozonteck</title>
<style>body{font:16px Arial;max-width:540px;margin:30px auto;padding:16px;color:#123}label{display:block;margin:18px 0 7px}.field{height:44px;border:1px solid #789;padding:8px;border-radius:8px}button{margin-top:20px;padding:14px;background:#007b70;color:white;border:0;border-radius:8px}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style>
<h1>Homologação isolada</h1><p>Somente cartão fictício oficial. Conta de teste confirmada. Sem cobrança real, banco da loja ou e-mail.</p>
<p>Mastercard fictício: 5480832801033311 · 11/30 · 123</p>
<input type="hidden" id="deviceId"><script src="https://www.mercadopago.com/v2/security.js" view="checkout" output="deviceId"></script><script src="https://sdk.mercadopago.com/js/v2"></script>
<form id="test"><label>Número do cartão</label><div class="field" id="number"></div><label>Validade</label><div class="field" id="expiry"></div><label>CVV</label><div class="field" id="cvv"></div><button>Validar pagamento fictício</button></form><pre id="result" role="status">Carregando campos seguros...</pre>
<script>
const mp=new MercadoPago(${JSON.stringify(env.ORDERS_TEST_PUBLIC_KEY)},{locale:'pt-BR'});
for(const [type,id,label] of [['cardNumber','number','Número do cartão'],['expirationDate','expiry','Validade'],['securityCode','cvv','CVV']])mp.fields.create(type,{placeholder:label,srLabel:label,style:{fontSize:'16px',height:'30px'}}).mount(id);
document.getElementById('result').textContent='Preencha apenas o cartão fictício acima.';
document.getElementById('test').onsubmit=async event=>{event.preventDefault();const button=event.target.querySelector('button');button.disabled=true;
try{const deviceId=document.getElementById('deviceId').value;if(!deviceId)throw Error('Identificador de segurança ainda não disponível.');
const token=await mp.fields.createCardToken({cardholderName:'APRO-AUTH',identificationType:'CPF',identificationNumber:'12345678909'});
const response=await fetch('/test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:token.id,deviceId})});
document.getElementById('result').textContent=JSON.stringify(await response.json(),null,2);
}catch{document.getElementById('result').textContent='Teste não concluído. Confira os campos fictícios e a conexão.';button.disabled=false;}};
</script></html>`;
const server = http.createServer(async (request, response) => {
  let stage = 'request';
  const send = (status, body, type='application/json') => { response.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'none'; object-src 'none'" }); response.end(body); };
  try {
    if (!['127.0.0.1:3458', 'localhost:3458'].includes(request.headers.host)) return send(403, '{}');
    if (request.method === 'GET' && request.url === '/') return send(200, page, 'text/html;charset=utf-8');
    if (request.method !== 'POST' || request.url !== '/test' || request.headers.origin !== origin || attempted) return send(403, '{}');
    let bytes=0; const chunks=[];
    for await (const chunk of request) { bytes+=chunk.length; if(bytes>4096)return send(413,'{}'); chunks.push(chunk); }
    const {token, deviceId}=JSON.parse(Buffer.concat(chunks).toString());
    if (typeof token!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(token))return send(400,JSON.stringify({error:'INVALID_TEST_TOKEN'}));
    if (typeof deviceId!=='string'||!/^[\x21-\x7e]{1,2048}$/.test(deviceId))return send(400,JSON.stringify({error:'INVALID_DEVICE_FORMAT'}));
    stage = 'verify_test_card';
    const card = await get('/v1/card_tokens/'+encodeURIComponent(token));
    if (card.public_key!==env.ORDERS_TEST_PUBLIC_KEY||card.first_six_digits!=='548083'||card.last_four_digits!=='3311'
      ||card.cardholder?.name!=='APRO-AUTH'||card.expiration_year!==2030||card.expiration_month!==11)throw Error('OFFICIAL_FICTITIOUS_CARD_REQUIRED');
    attempted=true;
    stage = 'create_test_order';
    const reference=randomUUID();
    const body=buildOrdersRequest({totalInCents:999,reference,description:'Homologacao isolada pelo navegador',method:'credit_card',
      card:{id:'master',token,installments:1},items:[{code:'QA-BROWSER',title:'Produto ficticio de homologacao',quantity:1,unitPriceInCents:999,categoryId:'others'}],
      phone:'11999991234',
      ...(registrationQuality ? {payerRegisteredAt:'2026-01-01T00:00:00.000Z'} : {}),
      payer:{email:'test_payer@example.com',first_name:'APRO-AUTH',last_name:'Teste',identification:{type:'CPF',number:'12345678909'},
        address:{zip_code:'06233030',street_name:'Rua de Teste',street_number:'123',neighborhood:'Centro',city:'Osasco',federal_unit:'SP'}}});
    const {raw}=await createOrderResponse(client,body,reference,deviceId);
    if(!/^ORDTST[A-Z0-9]+$/.test(raw.id))throw Error('TEST_ORDER_REQUIRED');
    stage = 'read_test_order';
    const confirmed=normalizeOrdersResponse(await client.get({id:raw.id}),{id:raw.id,reference,totalInCents:999,accountId:String(seller.id),applicationId:env.ORDERS_TEST_APPLICATION_ID});
    const report={date:new Date().toISOString(),testSellerConfirmed:true,frontendSdk:true,deviceIdForwarded:true,orderId:confirmed.id,status:confirmed.status,
      statusDetail:confirmed.statusDetail,...(registrationQuality ? {registrationDateSent:body.additional_info?.['payer.registration_date']==='2026-01-01T00:00:00.000Z'} : {}),
      scope:'Official SDK secure fields and generated device ID; fictitious test seller/card only; no shop DB or email.'};
    await writeFile(reportPath,JSON.stringify(report,null,2)+'\n');
    send(200,JSON.stringify(report));
  } catch (error) { send(503,JSON.stringify({error:'ISOLATED_TEST_UNAVAILABLE',stage,
    codes:(Array.isArray(error?.errors)?error.errors:[]).map(item=>item?.code).filter(code=>typeof code==='string'&&/^[a-z][a-z0-9_]{0,70}$/.test(code)),
    reason:['TEST_READ_UNAVAILABLE','OFFICIAL_FICTITIOUS_CARD_REQUIRED','TEST_ORDER_REQUIRED','INVALID_DEVICE_ID','ORDER_IDENTITY_MISMATCH'].includes(error?.message)?error.message:null})); }
});
server.listen(3458,'127.0.0.1',()=>console.log('Verified test-only browser flow: http://127.0.0.1:3458/'));
setTimeout(()=>server.close(),15*60*1000).unref();
