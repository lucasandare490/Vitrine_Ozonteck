// One isolated compatibility check. No production environment, database or email.
import { readFile, writeFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { MercadoPagoConfig, Order } from 'mercadopago';
const env = parseEnv(await readFile('.env.orders-test.local', 'utf8'));
const response = await fetch('https://api.mercadopago.com/users/me', {
  headers: { Authorization: 'Bearer ' + env.ORDERS_TEST_ACCESS_TOKEN }, signal: AbortSignal.timeout(15000),
});
if (!response.ok) throw new Error('TEST_IDENTITY_UNAVAILABLE');
const user = await response.json();
if (!user.tags?.includes('test_user') || user.site_id !== 'MLB'
  || env.ORDERS_TEST_ACCESS_TOKEN.match(/^APP_USR-(\d+)-/)?.[1] !== env.ORDERS_TEST_APPLICATION_ID) throw new Error('TEST_ACCOUNT_REQUIRED');
const ts = createRequire(import.meta.url)('typescript'), output = {};
vm.runInNewContext(ts.transpileModule(await readFile('lib/server/mercado-pago-orders.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, { exports: output, URL, Date });
const reference = randomUUID();
const body = output.buildOrdersRequest({ totalInCents: 999, reference, description: 'Compatibilidade isolada', method: 'boleto',
  payer: { email: 'test_payer@example.com', first_name: 'APRO', last_name: 'Teste', identification: { type: 'CPF', number: '12345678909' },
    address: { zip_code: '06233030', street_name: 'Rua de Teste', street_number: '123', neighborhood: 'Centro', city: 'Osasco', federal_unit: 'SP' } } });
const flat = process.argv.includes('--documented-flat');
body.additional_info = flat
  ? { 'payer.registration_date': '2026-01-01T00:00:00.000Z' }
  : { payer: { registration_date: '2026-01-01T00:00:00.000Z' } };
const report = { date: new Date().toISOString(), testSellerConfirmed: true, field: 'additional_info.payer.registration_date', supported: false,
  structure: flat ? 'flat literal dotted key documented for Orders' : 'nested payer object',
  scope: 'Fictitious boleto request only; no production payment, shop database or messages.' };
try {
  const client = new Order(new MercadoPagoConfig({ accessToken: env.ORDERS_TEST_ACCESS_TOKEN, options: { timeout: 15000 } }));
  const result = await client.create({ body, requestOptions: { idempotencyKey: reference } });
  if (!/^ORDTST[A-Z0-9]+$/.test(result.id)) throw new Error('TEST_RESPONSE_REQUIRED');
  const confirmed = await client.get({ id: result.id });
  if (confirmed.id !== result.id || confirmed.external_reference !== reference || String(confirmed.user_id) !== String(user.id)) throw new Error('TEST_RESPONSE_REQUIRED');
  report.supported = true; report.testOrderId = result.id;
  report.registrationDateReturned = confirmed.additional_info?.['payer.registration_date'] === '2026-01-01T00:00:00.000Z';
} catch (error) {
  if (!Array.isArray(error?.errors)) throw new Error('COMPATIBILITY_CHECK_INCONCLUSIVE');
  report.codes = error.errors.map(item => item.code).filter(code => typeof code === 'string' && /^[a-z_]{1,70}$/.test(code));
  report.mentionedProperties = [...new Set(error.errors.flatMap(item => String(item.message || '').match(/\badditional_info(?:\.[a-z_]+)*\b|\bregistration_date\b/g) || []))];
}
await writeFile(flat ? 'docs/payment-registration-flat-field-2026-12-02.json' : 'docs/payment-registration-field-2026-12-02.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report));
