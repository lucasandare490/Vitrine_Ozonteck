import test from 'node:test';
import assert from 'node:assert/strict';
import { productVideoLabels20261202 as labels } from '../lib/product-video-labels-20261202.ts';
import { getPublicProductContent } from '../lib/product-public-content.ts';
import { novemberLaunchProducts } from '../lib/product-november-launch.ts';

test('each reviewed bottle has its own complete composition in the customer content', () => {
  assert.equal(Object.keys(labels).length, 6);
  assert.equal(new Set(Object.values(labels).map(label => label.file)).size, 6);
  assert.equal(new Set(Object.values(labels).map(label => label.ingredients.join(','))).size, 6);
  for (const [code, label] of Object.entries(labels)) {
    const content = getPublicProductContent(code)!;
    const composition = content.sections!.filter(section => section.title === 'Composição (INCI)');
    assert.equal(composition.length, 1, code);
    assert.equal(composition[0].items[0], label.ingredients.join(', ') + '.');
    assert.ok(label.ingredients.length >= 35, code);
    assert.equal(new Set(label.ingredients).size, label.ingredients.length, code);
    assert.ok(content.sections!.some(section => section.title === 'Precauções' && section.items.some(item => item.includes('olhos'))));
    assert.doesNotMatch(JSON.stringify(content), /relação é parcial|transcrição integral.*não permitem/i);
    const product = novemberLaunchProducts.find(product => product.code === code)!;
    assert.equal(product.category, 'Cuidados Capilares');
    assert.ok(product.name.includes('300 ml'));
  }
});

test('the formulas preserve readable differences rather than copying the range formula', () => {
  const has = (code: string, ingredient: string) => labels[`CAP-WO3-${code}-300`].ingredients.includes(ingredient);
  assert.ok(has('DTX', 'Citrus Limon Fruit Extract'));
  assert.ok(!has('EQ', 'Citrus Limon Fruit Extract'));
  assert.ok(has('EQ', 'Citronellol'));
  assert.ok(has('HYD', 'Lanolin'));
  assert.ok(!has('PTN', 'Lanolin'));
  assert.ok(has('PTN', 'Hydrolyzed Milk Protein'));
  assert.ok(has('LIP', 'Macadamia Ternifolia Seed Oil'));
  assert.ok(!has('HYD', 'Macadamia Ternifolia Seed Oil'));
  assert.ok(has('AMR', 'Hydroxyisohexyl 3-Cyclohexene Carboxaldehyde'));
  assert.ok(has('AMR', 'Butylphenyl Methylpropional'));
});

test('products absent from the ZIP keep their own existing content and disclosures', () => {
  assert.equal(labels['P100-SUPREMO'], undefined);
  assert.equal(labels['NUT-VISARIS'], undefined);
  assert.ok(novemberLaunchProducts.find(product => product.code === 'P100-SUPREMO')!.missing.length > 0);
  assert.match(JSON.stringify(getPublicProductContent('NUT-VISARIS')), /590 mg/);
});
