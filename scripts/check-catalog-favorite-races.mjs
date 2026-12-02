// Exercises the real hook with delayed database responses; no network or real writes.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createComponentHarness, flushAsync } from './component-test-harness.mjs';

function mount({ delayedSession = false } = {}) {
  const reads = [], writes = [], events = [];
  let changed, initial;
  const session = new Promise(resolve => { initial = resolve; });
  const supabase = {
    auth: {
      getSession: () => session,
      onAuthStateChange(callback) { changed = callback; return { data: { subscription: { unsubscribe() {} } } }; },
    },
    from() {
      let kind = 'read';
      const filters = [];
      const query = {
        select() { return query; }, eq(...values) { filters.push(values); return query; },
        insert() { kind = 'write'; return query; }, delete() { kind = 'write'; return query; },
        maybeSingle() { return query; },
        then(resolve, reject) { return new Promise((done, fail) => (kind === 'read' ? reads : writes).push({ filters, done, fail })).then(resolve, reject); },
      };
      return query;
    },
  };
  const harness = createComponentHarness('components/useCatalogFavorites.ts', { entry: 'useCatalogFavorites', supabase, window: { dispatchEvent(event) { events.push(event.type); } } });
  const render = () => harness.render();
  render();
  if (!delayedSession) initial({ data: { session: { user: { id: 'a' } } } });
  const settleSession = async () => { await flushAsync(); harness.flushTimeouts(); await flushAsync(); };
  const switchUser = async owner => { changed('SIGNED_IN', owner ? { user: { id: owner } } : null); await settleSession(); };
  const finishRead = async (index, codes) => { reads[index].done({ data: codes.map(produto_code => ({ produto_code })), error: null }); await flushAsync(); };
  return { harness, render, reads, writes, events, initial, settleSession, switchUser, finishRead };
}

test('catalog favorites: a delayed initial session cannot restore a signed-out account', async () => {
  const m = mount({ delayedSession: true }); await m.switchUser(null);
  m.initial({ data: { session: { user: { id: 'a' } } } }); await m.settleSession();
  assert.equal(m.reads.length, 0); assert.equal(await m.render().toggle('P'), 'guest'); m.harness.unmount();
});

test('catalog favorites: a previous owner response cannot overwrite the new owner', async () => {
  const m = mount(); await m.settleSession(); await m.switchUser('b');
  await m.finishRead(1, ['B']); await m.finishRead(0, ['A']);
  assert.deepEqual([...m.render().favorites], ['B']); m.harness.unmount();
});

test('catalog favorites: database errors never mark an unconfirmed save as successful', async () => {
  const m = mount(); await m.settleSession(); await m.finishRead(0, []);
  const result = m.render().toggle('P'); await flushAsync();
  m.writes[0].done({ error: { message: 'offline' } }); await flushAsync();
  assert.equal(await result, 'failed'); assert.deepEqual([...m.render().favorites], []);
  assert.equal(m.render().ready, false); assert.ok(m.render().error); m.harness.unmount();
});

test('catalog favorites: repeated taps produce one write and only a verified row marks the heart', async () => {
  const m = mount(); await m.settleSession(); await m.finishRead(0, []);
  const before = m.render(), result = before.toggle('P');
  assert.equal(await before.toggle('P'), 'ignored'); await flushAsync(); assert.equal(m.writes.length, 1);
  assert.deepEqual([...m.render().favorites], []);
  m.writes[0].done({ error: null }); await flushAsync();
  m.reads[1].done({ data: { produto_code: 'P' }, error: null }); await flushAsync();
  assert.equal(await result, 'saved'); assert.deepEqual([...m.render().favorites], ['P']);
  assert.deepEqual(m.events, ['atualizarFavoritos']); m.harness.unmount();
});

test('catalog favorites: account changes discard an in-flight write result', async () => {
  const m = mount(); await m.settleSession(); await m.finishRead(0, []);
  const result = m.render().toggle('P'); await flushAsync(); await m.switchUser('b');
  await m.finishRead(1, ['B']); m.writes[0].done({ error: null }); await flushAsync();
  assert.equal(await result, 'ignored'); assert.deepEqual([...m.render().favorites], ['B']); assert.equal(m.events.length, 0); m.harness.unmount();
});

test('catalog favorites: unmount discards pending responses without state updates', async () => {
  const m = mount(); await m.settleSession(); m.harness.unmount(); await m.finishRead(0, ['A']);
  assert.equal(m.harness.updatesAfterUnmount, 0);
});
