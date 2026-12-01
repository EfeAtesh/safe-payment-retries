const { randomUUID } = require('node:crypto');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { DatabaseSync } = require('node:sqlite');

function openPaymentDemo(dir) {
  const provider = new DatabaseSync(join(dir, 'provider.db'));
  const merchant = new DatabaseSync(join(dir, 'merchant.db'));
  provider.exec('CREATE TABLE IF NOT EXISTS charges (key TEXT PRIMARY KEY, id TEXT, amount INTEGER)');
  merchant.exec('CREATE TABLE IF NOT EXISTS receipts (key TEXT PRIMARY KEY, charge_id TEXT)');

  function processPayment(orderId, amount, { crash = false } = {}) {
    // Keep the key stable for this logical payment, including retries.
    const key = 'pay:' + orderId;
    provider.prepare('INSERT INTO charges VALUES (?, ?, ?) ON CONFLICT(key) DO NOTHING')
      .run(key, randomUUID(), amount);
    const charge = provider.prepare('SELECT * FROM charges WHERE key = ?').get(key);
    if (charge.amount !== amount) throw new Error('Same payment key with different amount');
    if (crash) throw new Error('Worker stopped after charge');
    merchant.prepare('INSERT INTO receipts VALUES (?, ?) ON CONFLICT(key) DO NOTHING')
      .run(key, charge.id);
    return charge.id;
  }

  return { provider, merchant, processPayment, close() { provider.close(); merchant.close(); } };
}

if (require.main === module) {
  const dir = mkdtempSync(join(tmpdir(), 'payments-'));
  let demo = openPaymentDemo(dir);
  try {
    try { demo.processPayment('order-42', 1500, { crash: true }); }
    catch (error) { console.log(error.message); }
    demo.close();
    demo = openPaymentDemo(dir);
    console.log('Recovered receipt:', demo.processPayment('order-42', 1500));
    console.log('Charge count:', demo.provider.prepare('SELECT count(*) AS total FROM charges').get().total);
  } finally {
    demo.close();
    rmSync(dir, { recursive: true, force: true });
  }
}

module.exports = { openPaymentDemo };
