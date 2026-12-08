// Runs the real TSX lifecycle with a simulated external script; no network.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createComponentHarness, elements } from './component-test-harness.mjs';

function translator(initialMobile) {
  let mobile = initialMobile, initialized = 0, opened = 0;
  const scripts = [], listeners = new Map(), observers = new Set();
  const browser = {
    matchMedia: () => ({ matches: mobile, addEventListener() {}, removeEventListener() {} }),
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
    imports: { 'next/navigation': { usePathname: () => '/' } },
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
  const ready = () => {
    browser.VLibrasWidget.initBtn = { isConnected: true, click: () => { opened++; } };
    for (const observer of [...observers]) observer();
  };
  return { h, scripts, listeners, render, ready, opened: () => opened, resize: value => { mobile = value; }, loaded: () => listeners.get('load')?.(), initialized: () => initialized };
}

test('mobile translator: only the official script provides the launcher and the menu can open it', () => {
  const m = translator(true);
  const tree = m.render();
  assert.equal(elements(tree, 'button').length, 0);
  assert.equal(m.scripts.length, 1);
  m.h.dispatchWindowEvent('ozonteck:enable-libras'); m.render();
  m.loaded(); assert.equal(m.initialized(), 1);
  assert.equal(m.opened(), 0);
  m.ready(); assert.equal(m.opened(), 1);
  m.h.dispatchWindowEvent('ozonteck:enable-libras'); m.render();
  assert.equal(m.scripts.length, 1); assert.equal(m.initialized(), 1); assert.equal(m.opened(), 2); m.h.unmount();
});

test('desktop translator: preserves automatic loading and reuses the instance through viewport changes', () => {
  const m = translator(false);
  m.render(); assert.equal(m.scripts.length, 1); m.loaded();
  m.resize(true); m.render();
  m.resize(false); m.render();
  assert.equal(m.scripts.length, 1); assert.equal(m.initialized(), 1); m.h.unmount();
});

test('translator: unmount removes pending external callbacks and activation listener', () => {
  const m = translator(false); m.render(); m.h.unmount();
  assert.equal(m.listeners.size, 0); m.h.dispatchWindowEvent('ozonteck:enable-libras');
  assert.equal(m.h.updatesAfterUnmount, 0); assert.equal(m.initialized(), 0);
});
