import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import { startAccessibilitySync } from '../lib/accessibility-sync.ts';
import type { A11yPreferences } from '../store/useAccessibilityStore.ts';

function setup(t: TestContext) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let state = { textSize: 100 } as A11yPreferences;
  let auth: (owner: string | null) => void = () => undefined;
  let changed: () => void = () => undefined;
  let initial!: (owner: string | null) => void;
  const reads: Array<{ owner: string; resolve: (settings: Partial<A11yPreferences> | null) => void; reject: (error: Error) => void }> = [];
  const writes: Array<{ owner: string; textSize: number }> = [];
  const guestWrites: number[] = [];
  let errors = 0;
  const stop = startAccessibilitySync({
    getIdentity: () => new Promise<string | null>(resolve => { initial = resolve; }),
    subscribeIdentity: listener => { auth = listener; return () => { auth = () => undefined; }; },
    getState: () => state,
    subscribeState: listener => { changed = listener; return () => { changed = () => undefined; }; },
    reset: () => { state = { textSize: 100 } as A11yPreferences; changed(); },
    hydrate: settings => { state = { ...state, ...settings }; changed(); },
    read: owner => new Promise((resolve, reject) => reads.push({ owner, resolve, reject })),
    write: async (owner, settings) => { writes.push({ owner, textSize: settings.textSize }); },
    onGuest: () => undefined, onError: () => { errors++; },
    onGuestChange: preferences => { guestWrites.push(preferences.textSize); },
  });
  return { reads, writes, guestWrites, stop, initial: (owner: string | null) => initial(owner),
    auth: (owner: string | null) => auth(owner),
    change: (textSize: number) => { state = { ...state, textSize }; changed(); },
    get state() { return state; }, get errors() { return errors; } };
}

test('only guest changes reach browser-local persistence', async t => {
  const m = setup(t);
  m.change(110);
  m.auth(null);
  m.change(120);
  m.auth('A');
  m.change(130);
  m.auth(null);
  assert.deepEqual(m.guestWrites, [120]);
  m.stop();
});

test('accessibility sync: a stale initial session cannot replace a newer auth event', async t => {
  const m = setup(t); m.auth('B'); m.initial('A'); await setImmediate(); t.mock.timers.tick(1);
  assert.deepEqual(m.reads.map(r => r.owner), ['B']); m.stop();
});

test('accessibility sync: logout discards an in-flight preference read', async t => {
  const m = setup(t); m.auth('A'); t.mock.timers.tick(1); m.auth(null);
  m.reads[0].resolve({ textSize: 160 }); await setImmediate(); t.mock.timers.tick(2000);
  assert.equal(m.state.textSize, 100); assert.equal(m.writes.length, 0); m.stop();
});

test('accessibility sync: switching accounts cancels the previous debounce and never writes its draft to the new owner', async t => {
  const m = setup(t); m.auth('A'); t.mock.timers.tick(1); m.reads[0].resolve({ textSize: 120 }); await setImmediate();
  m.change(150); m.auth('B'); t.mock.timers.tick(1);
  m.reads[1].resolve({ textSize: 110 }); await setImmediate(); t.mock.timers.tick(2000);
  assert.equal(m.state.textSize, 110); assert.deepEqual(m.writes, []);
  m.change(130); t.mock.timers.tick(1000); await setImmediate();
  assert.deepEqual(m.writes, [{ owner: 'B', textSize: 130 }]); m.stop();
});

test('accessibility sync: hydration and token refresh do not save defaults over stored preferences', async t => {
  const m = setup(t); m.auth('A'); t.mock.timers.tick(1); m.reads[0].resolve({ textSize: 140 }); await setImmediate();
  m.auth('A'); t.mock.timers.tick(2000);
  assert.equal(m.reads.length, 1); assert.equal(m.writes.length, 0); assert.equal(m.state.textSize, 140); m.stop();
});

test('accessibility sync: returning to the same account does not accept a read from its previous session', async t => {
  const m = setup(t); m.auth('A'); t.mock.timers.tick(1); m.auth(null); m.auth('A'); t.mock.timers.tick(1);
  m.reads[1].resolve({ textSize: 130 }); await setImmediate();
  m.reads[0].resolve({ textSize: 190 }); await setImmediate();
  assert.equal(m.state.textSize, 130); assert.equal(m.writes.length, 0); m.stop();
});

test('accessibility sync: edits made while loading are preserved and saved only after a successful read', async t => {
  const m = setup(t); m.auth('A'); t.mock.timers.tick(1); m.change(170);
  t.mock.timers.tick(2000); assert.equal(m.writes.length, 0);
  m.reads[0].resolve({ textSize: 120 }); await setImmediate(); t.mock.timers.tick(1000); await setImmediate();
  assert.equal(m.state.textSize, 170); assert.deepEqual(m.writes, [{ owner: 'A', textSize: 170 }]); m.stop();
});

test('accessibility sync: a failed read does not overwrite the account and unmount ignores late completion', async t => {
  const m = setup(t); m.auth('A'); t.mock.timers.tick(1); m.reads[0].reject(Error('offline')); await setImmediate();
  m.change(180); t.mock.timers.tick(2000); assert.equal(m.writes.length, 0); assert.equal(m.errors, 1);
  m.auth('B'); t.mock.timers.tick(1); m.stop(); m.reads[1].resolve({ textSize: 190 }); await setImmediate();
  assert.equal(m.state.textSize, 100); assert.equal(m.writes.length, 0);
});
