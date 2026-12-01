import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { novemberLaunchProducts, novemberHairLabels } from '../lib/product-november-launch.ts';
import { productOfficialCodes, isValidEan13 } from '../lib/product-official-codes.ts';
import { getPublicProductContent, getPublicProductSpecifications } from '../lib/product-public-content.ts';
import { matchesPerfumeryVolume } from '../lib/perfumery-filter.ts';

test('all eight new identities have distinct valid EANs, official photos and usable public pages', () => {
  assert.equal(novemberLaunchProducts.length, 8);
  assert.equal(new Set(novemberLaunchProducts.map(p => p.ean)).size, 8);
  for (const p of novemberLaunchProducts) {
    assert.ok(isValidEan13(p.ean), p.code);
    assert.equal(productOfficialCodes[p.code].codigoOriginal, p.officialCode);
    const bytes = readFileSync(`public/produtos/${p.image}`);
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    const content = getPublicProductContent(p.code);
    assert.equal(content?.summary, p.summary);
    const specs = getPublicProductSpecifications(p);
    assert.ok(specs.some(s => s.label === 'Código EAN' && s.value === p.ean));
    assert.ok(specs.some(s => s.label === 'Apresentação'));
  }
});

test('WO3 home-care presentations keep their own volume, instructions and identities', () => {
  for (const p of novemberLaunchProducts.filter(p => p.category === 'Cuidados Capilares')) {
    assert.match(getPublicProductSpecifications(p).find(s => s.label === 'Apresentação')!.value, /300 ml/);
    const text = JSON.stringify(getPublicProductContent(p.code));
    assert.doesNotMatch(text, /1 litro|1000 ml|sem sulfato|sem parabenos/i);
    assert.ok(text.includes(`pH informado no rótulo: ${novemberHairLabels[p.code].ph}.`), 'pH must match the supplied label for this exact 300 ml presentation');
    if (p.name.includes('Máscara')) assert.match(text, /5 minutos/);
  }
});

test('Supremo 100 ml appears in the 100 ml filter without changing the 17 ml presentation', () => {
  assert.equal(matchesPerfumeryVolume('P100-SUPREMO', '100'), true);
  assert.equal(matchesPerfumeryVolume('P100-SUPREMO', '17'), false);
  assert.equal(matchesPerfumeryVolume('PERF-SUPREMO', '17'), true);
  const text = JSON.stringify(getPublicProductContent('P100-SUPREMO'));
  assert.doesNotMatch(text, /12 horas|vegano|cruelty|inspirado|Dior/i);
});

test('Visaris retains the photographed daily portion, full ingredients and safety warnings', () => {
  const text = JSON.stringify(getPublicProductContent('NUT-VISARIS'));
  for (const expected of ['590 mg', '1,18 g', '800 µg', 'Astaxantina: 4 mg', 'Luteína: 10 mg', 'Zeaxantina: 2 mg', 'gelatina', 'estearato de magnésio', '19 anos', 'gestantes, lactantes e crianças', 'não é um medicamento', '55.172.192/0001-05', '25351.197161/2026-03']) assert.ok(text.includes(expected), expected);
  assert.doesNotMatch(text, /cura|catarata|glaucoma|500 mg|garantia|aprovado pela Anvisa|9999/i);
});
