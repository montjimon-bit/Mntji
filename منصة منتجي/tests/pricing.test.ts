import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeOmanPhone } from '../shared/config.js';
import { storeTotals, sumTotals } from '../shared/pricing.js';

test('shipping is charged below the free threshold and waived at it', () => {
  assert.deepEqual(storeTotals([{ price: 9.5, qty: 2 }]), { subtotal: 19, shipping: 2, vat: 0.95, total: 21.95 });
  assert.equal(storeTotals([{ price: 12.5, qty: 2 }]).shipping, 0);
  assert.equal(storeTotals([]).total, 0);
});

test('baisa math does not drift', () => {
  const t = storeTotals([{ price: 0.1, qty: 3 }, { price: 0.2, qty: 1 }]);
  assert.equal(t.subtotal, 0.5);
  assert.equal(t.vat, 0.025);
  assert.equal(t.total, 2.525);
  assert.equal(sumTotals([t, t]).total, 5.05);
});

test('omani phone normalisation', () => {
  assert.equal(normalizeOmanPhone('9123 4567'), '96891234567');
  assert.equal(normalizeOmanPhone('+968 71234567'), '96871234567');
  assert.equal(normalizeOmanPhone('81234567'), null);
  assert.equal(normalizeOmanPhone('912345678'), null);
});
