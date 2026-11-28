import test from 'node:test';
import assert from 'node:assert/strict';
import { benefitPrice } from '../lib/benefit-price.ts';
import { getOrderStatus } from '../lib/order-status.ts';
import { accountDeviceLabel } from '../lib/account-device.ts';
test('benefit: displays savings only for approved, loaded and genuinely lower prices', () => {
  assert.deepEqual(benefitPrice(179.90,89.95,true,true),{discounted:true,percent:50});
  for (const args of [[100,50,false,true],[100,50,true,false],[100,100,true,true],[100,101,true,true],[100,0,true,true],[NaN,50,true,true]] as const) assert.equal(benefitPrice(args[0],args[1],args[2],args[3]).discounted,false);
});
test('device label recognizes browser families without claiming a verified device inventory', () => {
  assert.equal(accountDeviceLabel('Mozilla Windows Chrome/120 OPR/100'),'Opera • Windows');
  assert.equal(accountDeviceLabel('Mozilla iPhone CriOS/120 Safari/1'),'Chrome ou navegador compatível • iPhone/iPad');
  assert.equal(accountDeviceLabel('Macintosh Mobile Safari/1'),'Safari • iPhone/iPad');
  assert.equal(accountDeviceLabel('Android Chrome/120 EdgA/100'),'Microsoft Edge • Android');
});
test('latest order: unapproved historical fulfilment never becomes a paid delivery timeline', () => {
  for(const status of ['preparando','enviado','entregue']) {
    const value=getOrderStatus(status,'pending'); assert.equal(value.paid,false); assert.equal(value.stage,0); assert.equal(value.label,'Pagamento em conferência');
  }
  assert.equal(getOrderStatus('enviado','approved').stage,2);
  assert.equal(getOrderStatus('reserva_expirada','pending').label,'Prazo de pagamento encerrado');
});
