// Runs the real TSX lifecycle with a simulated external script; no network.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createComponentHarness, elements } from './component-test-harness.mjs';

function translator(initialMobile) {
  let mobile = initialMobile, initialized = 0, opened = 0;
  const scripts = [], listeners = new Map(), observers = new Set();
  const browser = {
    matchMedia: () => ({ matches: mobile }),
    MutationObserver: class {
      constructor(callback) { this.callback = callback; }
      observe() { observers.add(this.callback); }
      disconnect() { observers.delete(this.callback); }
    },
    requestAnimationFrame: callback => { callback(); return 1; },
    cancelAnimationFrame() {},
    VLibras: { Widget: class { constructor() { initialized++; } } },
    VLibrasWidget: {},
  };
  const h = createComponentHarness('components/VLibrasWidget.tsx', {
    imports: { 'lucide-react': { Hand: 'svg' } },
    window: browser,
    document: {
      documentElement: { dataset: {} },
      getElementById: () => null,
      querySelector: () => scripts[0],
      createElement: () => ({ dataset: {}, addEventListener: (name, callback) => listeners.set(name, callback), removeEventListener: name => listeners.delete(name) }),
      body: { appendChild: script => scripts.push(script) },
    },
  });
  const render = () => h.render();
  const hidden = () => elements(render(), 'div')[0].props.hidden;
  const shortcut = () => elements(render(), 'button')[0];
  const ready = () => {
    browser.VLibrasWidget.initBtn = { isConnected: true, click: () => { opened++; } };
    for (const observer of [...observers]) observer();
  };
  return { h, scripts, listeners, hidden, shortcut, ready, opened: () => opened, resize: value => { mobile = value; }, loaded: () => listeners.get('load')?.(), initialized: () => initialized };
}

test('mobile translator: a visible shortcut loads the script on demand', () => {
  const m = translator(true);
  assert.equal(m.hidden(), true); assert.equal(m.scripts.length, 0);
  assert.equal(m.shortcut().props['aria-label'], 'Ativar tradutor de Libras');
  m.shortcut().props.onClick();
  assert.equal(m.hidden(), false); assert.equal(m.scripts.length, 1);
  assert.equal(m.shortcut().props.disabled, true);
  m.loaded(); assert.equal(m.initialized(), 1);
  assert.equal(m.opened(), 0);
  m.ready(); assert.equal(m.opened(), 1);
  m.h.dispatchWindowEvent('ozonteck:enable-libras'); m.hidden();
  assert.equal(m.scripts.length, 1); assert.equal(m.initialized(), 1); assert.equal(m.opened(), 2); m.h.unmount();
});

test('desktop translator: preserves automatic loading and reuses the instance through viewport changes', () => {
  const m = translator(false);
  assert.equal(m.hidden(), false); assert.equal(m.scripts.length, 1); m.loaded();
  m.resize(true); assert.equal(m.hidden(), true);
  m.resize(false); assert.equal(m.hidden(), false);
  assert.equal(m.scripts.length, 1); assert.equal(m.initialized(), 1); m.h.unmount();
});

test('translator: unmount removes pending external callbacks and activation listener', () => {
  const m = translator(false); m.hidden(); m.h.unmount();
  assert.equal(m.listeners.size, 0); m.h.dispatchWindowEvent('ozonteck:enable-libras');
  assert.equal(m.h.updatesAfterUnmount, 0); assert.equal(m.initialized(), 0);
});
