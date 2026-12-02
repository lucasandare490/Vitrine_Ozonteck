// Read-only production capability inspection. Never creates tokens, orders or payments.
import { readFile, writeFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';

try {
  const env = parseEnv(await readFile('.env', 'utf8'));
  const token = env.MP_ORDERS_ACCESS_TOKEN;
  if (!token || !env.MP_ORDERS_ACCOUNT_ID || !env.MP_ORDERS_APPLICATION_ID) throw Error('CONFIG_REQUIRED');
  const get = async path => {
    const response = await fetch('https://api.mercadopago.com' + path, {
      headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(20000), redirect: 'error',
    });
    if (!response.ok) throw Error('READ_UNAVAILABLE');
    return response.json();
  };
  const seller = await get('/users/me');
  if (String(seller.id) !== env.MP_ORDERS_ACCOUNT_ID || seller.site_id !== 'MLB'
    || seller.tags?.includes('test_user') || token.match(/^APP_USR-(\d+)-/)?.[1] !== env.MP_ORDERS_APPLICATION_ID) throw Error('IDENTITY_MISMATCH');
  const methods = await get('/v1/payment_methods');
  if (!Array.isArray(methods)) throw Error('INVALID_CATALOG');
  const report = {
    checkedAt: new Date().toISOString(), scope: 'Authenticated GET requests only; verified production seller and application.',
    productionSellerConfirmed: true,
    debitCatalog: methods.filter(method => method.payment_type_id === 'debit_card')
      .map(({ id, name, status, processing_modes }) => ({ id, name, status, processingModes: processing_modes })),
    availableTypes: [...new Set(methods.filter(method => method.status === 'active').map(method => method.payment_type_id))],
    canCreateProductionPaymentConfirmed: false,
    realChargeCreated: false,
    limitation: 'Catalog availability is not a transaction-level collector authorization or a promise that all debit brands are accepted.',
  };
  await writeFile('docs/payment-production-methods-2026-12-02.json', JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report));
} catch {
  console.error('READ_ONLY_PRODUCTION_METHOD_CHECK_UNAVAILABLE');
  process.exitCode = 1;
}
