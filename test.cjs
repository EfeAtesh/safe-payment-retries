const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { openPaymentDemo } = require('./app.cjs');

test('retry after a worker crash returns the original charge', t => {
  const dir = mkdtempSync(join(tmpdir(), 'payments-test-'));
  let demo = openPaymentDemo(dir);
  t.after(() => {
    demo.close();
    rmSync(dir, { force: true, recursive: true });
  });
  assert.throws(() => demo.processPayment('order-42', 1500, { crash: true }), /Worker stopped/);
  const original = demo.provider.prepare('SELECT id FROM charges').get().id;
  assert.equal(demo.merchant.prepare('SELECT count(*) AS n FROM receipts').get().n, 0);
  demo.close();
  demo = openPaymentDemo(dir);
  assert.equal(demo.processPayment('order-42', 1500), original);
  assert.equal(demo.provider.prepare('SELECT count(*) AS n FROM charges').get().n, 1);
  assert.equal(demo.merchant.prepare('SELECT charge_id FROM receipts').get().charge_id, original);
  assert.throws(() => demo.processPayment('order-42', 1600), /different amount/);
});
