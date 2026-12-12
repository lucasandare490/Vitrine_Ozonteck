import assert from 'node:assert/strict';
import test from 'node:test';
import { safeLoginReturn, rememberOAuthReturn, consumeLoginReturn, supportsOAuthCallbackHost } from '../lib/login-return.ts';

test('returns to support and existing customer routes after login', () => {
  for (const route of ['/suporte', '/junte-se-a-nos', '/lista', '/conta/pedidos', '/produto/PERF-303-W',
    '/conta/pedidos?pedido=10000000-0000-0000-0000-000000000001', '/suporte?atendimento=10000000-0000-0000-0000-000000000002']) {
    assert.equal(safeLoginReturn(`?redirect=${encodeURIComponent(route)}`), route);
  }
});

test('rejects appended parameters on transactional return links', () => {
  const destination = '/conta/pedidos?pedido=10000000-0000-0000-0000-000000000001&next=//evil.invalid';
  assert.equal(safeLoginReturn(`?redirect=${encodeURIComponent(destination)}`), null);
});

test('rejects external, encoded, login-loop and unsupported destinations', () => {
  for (const route of ['https://evil.invalid', '//evil.invalid', '/\\evil.invalid', 'javascript:alert(1)', '/login', '/admin', '/suporte?redirect=https://evil.invalid', '/suporte#x', '/conta/../login', '/%2f%2fevil.invalid', '/produto/../login', '/produto/%2F%2Fevil.invalid', '/produto/QA?redirect=//evil.invalid', '/produto/QA#x']) {
    assert.equal(safeLoginReturn(`?redirect=${encodeURIComponent(route)}`), null);
  }
  assert.equal(safeLoginReturn(''), null);
});

function draftStorage() {
  const values = new Map<string, string>();
  return { values, getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); } };
}

test('OAuth permits site names and loopback, rejecting literal network IPs before leaving the preview', () => {
  for (const origin of ['http://localhost:3017', 'http://127.0.0.1:3017', 'http://[::1]:3017', 'https://ozonteck-recife.netlify.app']) {
    assert.equal(supportsOAuthCallbackHost(origin), true, origin);
  }
  for (const origin of ['http://192.168.100.8:3018', 'http://10.0.0.2', 'http://[fd00::1]', 'https://203.0.113.1', 'javascript:alert(1)', 'broken']) {
    assert.equal(supportsOAuthCallbackHost(origin), false, origin);
  }
});

test('OAuth returns to the selected product after a clean callback, once only', () => {
  const storage = draftStorage();
  rememberOAuthReturn(storage, '?redirect=%2Fproduto%2FBE-HID-SB', 1000);
  assert.equal(consumeLoginReturn(storage, '', 2000), '/produto/BE-HID-SB');
  assert.equal(consumeLoginReturn(storage, '', 2001), null);
  assert.equal(storage.values.size, 0);
});

test('OAuth discards expired, future, corrupted and forged destinations', () => {
  const storage = draftStorage();
  for (const value of [
    '{broken', JSON.stringify({ destination: '//evil.invalid', createdAt: 1000 }),
    JSON.stringify({ destination: '/admin', createdAt: 1000 }),
    JSON.stringify({ destination: '/produto/QA?token=private', createdAt: 1000 }),
    JSON.stringify({ destination: '/suporte', createdAt: '1000' }),
    JSON.stringify({ destination: '/suporte', createdAt: 3000 }),
    JSON.stringify({ destination: '/suporte', createdAt: -1000000 }),
  ]) {
    storage.setItem('ozonteck:oauth-return:v1', value);
    assert.equal(consumeLoginReturn(storage, '', 2000), null);
    assert.equal(storage.values.size, 0);
  }
});

test('a new login clears old intent and an explicit safe destination takes precedence', () => {
  const storage = draftStorage();
  rememberOAuthReturn(storage, '?redirect=/suporte', 1000);
  rememberOAuthReturn(storage, '', 1001);
  assert.equal(consumeLoginReturn(storage, '', 2000), null);
  rememberOAuthReturn(storage, '?redirect=/suporte', 2001);
  assert.equal(consumeLoginReturn(storage, '?redirect=/lista', 2002), '/lista');
  assert.equal(storage.values.size, 0);
});

test('blocked storage never breaks login or permits an unsafe destination', () => {
  const blocked = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); }, removeItem() { throw Error('blocked'); } };
  assert.doesNotThrow(() => rememberOAuthReturn(blocked, '?redirect=/suporte'));
  assert.equal(consumeLoginReturn(blocked, '?redirect=/suporte'), '/suporte');
  assert.equal(consumeLoginReturn(blocked, '?redirect=//evil.invalid'), null);
  assert.equal(consumeLoginReturn(null, ''), null);
});
