// npx tsx src/utils/feasibility.test.ts
import assert from 'node:assert/strict';
import { study, type Plan } from './feasibility';

const item = (amount: number) => ({ id: String(amount), label: '', amount });
const plan: Plan = { name: '', note: '', sectorId: '', price: 5, cost: 2, units: 100, start: [item(400), item(200)], monthly: [item(90)] };

const s = study(plan);
assert.deepEqual([s.capital, s.margin, s.profit, s.breakEven, s.payback, s.revenue], [600, 3, 210, 30, 3, 500]);
assert.deepEqual([s.cash[0], s.cash[1], s.cash.length], [-600, -390, 25]);

// 0.3 / 0.1 لا تصير 4 قطع
assert.equal(study({ ...plan, price: 0.3, cost: 0.2, monthly: [item(0.3)] }).breakEven, 3);

const losing = study({ ...plan, price: 2, cost: 2 });
assert.deepEqual([losing.breakEven, losing.payback, losing.profit], [null, null, -90]);

const none = study({ ...plan, start: [], monthly: [] });
assert.deepEqual([none.breakEven, none.payback, none.capital], [0, 0, 0]);

assert.equal(study(plan, ['slow']).units, 70);
assert.equal(study(plan, ['price', 'cost']).margin, 3.2);
assert.equal(study(plan, ['fixed']).profit, 192);
console.log('ok');
