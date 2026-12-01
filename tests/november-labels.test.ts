import test from 'node:test';
import assert from 'node:assert/strict';
import {novemberLaunchProducts,novemberHairLabels} from '../lib/product-november-launch.ts';
test('six supplied capillary labels enrich existing identities without treating a partial INCI as complete',()=>{
  assert.equal(Object.keys(novemberHairLabels).length,6);
  for(const [code,label] of Object.entries(novemberHairLabels)){
    const p=novemberLaunchProducts.find(p=>p.code===code)!;
    assert.ok(p.sections.some(s=>s.title==='Informações da embalagem'&&s.items.some(i=>i.includes(label.ph))));
    assert.ok(p.sections.some(s=>s.title==='Ingredientes destacados'&&s.items.some(i=>i.includes('relação é parcial'))));
    assert.ok(p.missing.some(i=>i.includes('integral')));
    assert.equal(p.sections.filter(s=>s.title==='Modo de uso').length,1);
  }
  assert.deepEqual(['AMR','PTN','LIP','HYD'].map(key=>novemberHairLabels[`CAP-WO3-${key}-300`].step),[1,2,3,4]);
  assert.equal(novemberLaunchProducts.length,8);
});
