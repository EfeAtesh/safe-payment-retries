# Preventing Duplicate Charges After a Worker Crash

A fake payment provider treats retries with the same idempotency key as a single charge. The worker crashes after receiving the provider's response but before writing the local record. The retry uses the same key. The provider and local table use separate database files. No real money is charged.

## Run

Node.js 24 or later is sufficient. No external packages are required.

```bash
npm start
```

Run `npm test` for automated verification.
