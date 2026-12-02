// Read-only verification of HTML delivered before hydration. No browser session,
// credentials, database writes, third-party requests, mail or payments.
import assert from 'node:assert/strict';
const base = process.argv.find(arg => arg.startsWith('--origin='))?.slice('--origin='.length) || 'http://127.0.0.1:3017';
const checks = [];
for (const [name, path] of [['home', '/'], ['login', '/login'], ['product', '/produto/CAP-WO3-EQ-300']]) {
  const response = await fetch(base + path, { signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200);
  const html = await response.text();
  // Ignore the serialized client-component payload: it is not painted HTML.
  const rendered = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  if (name === 'home') {
    assert.match(rendered, /<h1\b[^>]*>A ciência do ozônio\./);
    const hero = rendered.match(/<section\b[^>]*class="storefront-hero\b[\s\S]*?<\/section>/)?.[0];
    assert.ok(hero, 'Initial hero must be delivered before hydration');
    assert.doesNotMatch(hero, /opacity-0\b|visibility:\s*hidden|display:\s*none/, 'Primary introduction must not wait for JavaScript to become visible');
    assert.doesNotMatch(rendered, /<iframe\b[^>]*maps\.google/);
  } else if (name === 'login') {
    assert.match(rendered, /<form\b/);
    assert.match(rendered, /<input\b[^>]*type="email"/);
    assert.match(rendered, /Entrar com E-mail/);
  } else {
    assert.match(rendered, /<img\b[^>]*loading="eager"[^>]*fetchPriority="high"|<img\b[^>]*fetchPriority="high"[^>]*loading="eager"/i);
    assert.match(rendered, /WO3 Shampoo Equilibrium 300 ml/);
  }
  checks.push({ name, status: response.status, initialHtmlVerified: true });
}
console.log(JSON.stringify({ origin: base, scope: 'Delivered HTML before hydration only; not physical devices or provider settlement', checks, passed: true }, null, 2));
