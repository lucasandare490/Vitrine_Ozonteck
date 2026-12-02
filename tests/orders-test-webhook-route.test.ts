import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const sdk = require('mercadopago');
const secret = 'isolated-signature-fixture';
function receiver() {
  const output: { POST?: (request: Request) => Promise<Response> } = {};
  const mocks = {
    mercadopago: { WebhookSignatureValidator: sdk.WebhookSignatureValidator, InvalidWebhookSignatureError: sdk.InvalidWebhookSignatureError },
    'next/server': { NextResponse: { json: (body: unknown, options: ResponseInit) => Response.json(body, options) } },
    '@/lib/server/http': { RequestBodyError: class extends Error {}, readJsonBody: (request: Request) => request.json() },
  };
  vm.runInNewContext(ts.transpileModule(readFileSync('app/api/webhook/orders/test/route.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, { exports: output, URL, Date, process: { env: { MP_ORDERS_WEBHOOK_SECRET: secret } },
    require: (name: keyof typeof mocks) => { assert.ok(name in mocks, 'No database or payment dependencies allowed'); return mocks[name]; } });
  return output.POST!;
}
function request({ id = 'ORDTSTFIXTURE12345678', bodyId = id, live = false, valid = true, age = 0 }: {
  id?: string; bodyId?: string; live?: boolean; valid?: boolean; age?: number;
} = {}) {
  const timestamp = String(Math.floor(Date.now() / 1000) - age), requestId = 'test-request-fixture';
  const manifest = `id:${id.toLowerCase()};request-id:${requestId};ts:${timestamp};`;
  const digest = valid ? createHmac('sha256', secret).update(manifest).digest('hex') : '0'.repeat(64);
  return new Request(`https://shop.example.invalid/api/webhook/orders/test?data.id=${id}`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-request-id': requestId, 'x-signature': `ts=${timestamp},v1=${digest}` },
    body: JSON.stringify({ type: 'order', live_mode: live, data: { id: bodyId } }),
  });
}
test('test receiver acknowledges signed fictitious callbacks without business dependencies', async () => {
  const post = receiver();
  for (let repeat = 0; repeat < 2; repeat++) {
    const response = await post(request());
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { received: true, environment: 'test', businessActions: false });
  }
});
test('test receiver rejects production events, production identifiers, altered bodies and invalid signatures', async () => {
  const post = receiver();
  for (const options of [{ live: true }, { id: 'ORDREAL12345678' }, { bodyId: 'ORDTSTOTHER12345678' }]) {
    assert.equal((await post(request(options))).status, 400);
  }
  assert.equal((await post(request({ valid: false }))).status, 401);
  assert.equal((await post(request({ age: 601 }))).status, 401);
});
