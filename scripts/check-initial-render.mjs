// Read-only verification of HTML delivered before hydration. No browser session,
// credentials, database writes, third-party requests, mail or payments.
import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:3017';
const checks = [];
for (const [name, path] of [['home', '/'], ['login', '/login'], ['product', '/produto/CAP-WO3-EQ-300']]) {
  const response = await fetch(base + path, { signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200);
  const html = await response.text();
  // Ignore the serialized client-component payload: it is not painted HTML.
  const rendered = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  if (name === 'home') {
    assert.match(rendered, /<h1\b[^>]*>A ciência do ozônio\./);
    assert.doesNotMatch(rendered, /<iframe\b[^>]*maps\.google/);
  } else if (name === 'login') {
    assert.match(rendered, /<form\b/);
    assert.match(rendered, /<input\b[^>]*type="email"/);
    assert.match(rendered, /Entrar com E-mail/);
  } else {
    assert.match(rendered, /<link\b[^>]*rel="preload"[^>]*as="image"/);
    assert.match(rendered, /WO3 Shampoo Equilibrium 300 ml/);
  }
  checks.push({ name, status: response.status, initialHtmlVerified: true });
}
console.log(JSON.stringify({ scope: 'Local production HTML before hydration only; not physical devices or provider settlement', checks, passed: true }, null, 2));
