import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';
import { createHmac, randomUUID } from 'node:crypto';
const local = process.argv.includes('--local');
const origin = local ? 'http://127.0.0.1:3017' : 'https://ozonteck-recife.netlify.app';
const env = parseEnv(await readFile('.env', 'utf8'));
const secret = env.MP_ORDERS_TEST_WEBHOOK_SECRET || env.MP_ORDERS_WEBHOOK_SECRET;
assert.ok(secret, 'SIGNATURE_CONFIGURATION_REQUIRED');
const id = 'ORDTSTDEPLOYMENTFIXTURE123456';
const cases = [];
for (const [name, valid, live, expected] of [['invalid-signature', false, false, 401], ['production-rejected', true, true, 400], ['signed-test-received', true, false, 200]]) {
  const requestId = randomUUID(), timestamp = String(Math.floor(Date.now() / 1000));
  const digest = valid ? createHmac('sha256', secret).update(`id:${id.toLowerCase()};request-id:${requestId};ts:${timestamp};`).digest('hex') : '0'.repeat(64);
  const response = await fetch(`${origin}/api/webhook/orders/test?data.id=${id}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-request-id': requestId, 'x-signature': `ts=${timestamp},v1=${digest}` },
    body: JSON.stringify({ type: 'order', live_mode: live, data: { id } }), signal: AbortSignal.timeout(20000), redirect: 'error',
  });
  const body = await response.json().catch(() => ({}));
  cases.push({ name, status: response.status, passed: response.status === expected
    && (expected !== 200 || (body.received === true && body.environment === 'test' && body.businessActions === false)) });
}
const report = { date: new Date().toISOString(), environment: local ? 'local' : 'published', cases,
  passed: cases.every(item => item.passed), scope: 'Synthetic endpoint/signature checks only. No provider event delivery, database, stock or emails.' };
await writeFile(`docs/payment-test-webhook-${local ? 'local' : 'published'}-2026-12-02.json`, JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report));
if (!report.passed) process.exitCode = 1;
