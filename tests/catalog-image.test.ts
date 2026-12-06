import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { catalogImage } from '../lib/catalog-image.ts';

test('bundled copies match the active immutable uploads and replacements keep their original URL', (t) => {
  const evidence = JSON.parse(readFileSync(new URL('../docs/cadastro-oito-produtos-resultado-2026-11-30.json', import.meta.url), 'utf8'));
  const origin = new URL(evidence.registered[0].image_url).origin;
  const previous = process.env.NEXT_PUBLIC_SUPABASE_URL;
  process.env.NEXT_PUBLIC_SUPABASE_URL = origin;
  t.after(() => {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = previous;
  });
  assert.equal(evidence.registered.length, 8);
  for (const { image_url } of evidence.registered.filter((p: {code: string}) => p.code !== 'P100-SUPREMO')) {
    const path = catalogImage(image_url);
    assert.match(path, /^\/produtos\//);
    const bytes = readFileSync(new URL('../public' + path, import.meta.url));
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
    assert.ok(image_url.endsWith('/' + hash + '-' + path.split('/').pop()));
    const edited = image_url.replace(hash, '0000000000000000');
    assert.equal(catalogImage(edited), edited);
  }
  assert.equal(catalogImage(null), '');
});
