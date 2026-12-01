# Worker çökünce çift ödeme nasıl önlenir?

Sahte ödeme sağlayıcısı aynı idempotency anahtarıyla gelen tekrarları tek tahsilat olarak tutar. Worker yanıtı aldıktan sonra yerel kaydı yazmadan çöker. Tekrar aynı anahtarla yapılır. Sağlayıcının ve yerel tablonun ayrı veritabanı dosyaları vardır. Gerçek para çekilmez.

## Çalıştırma

Node.js 24 veya üstü yeterli. Harici paket kurulumu gerekmez.

```bash
npm start
```

Otomatik doğrulama için `npm test` çalıştır.
