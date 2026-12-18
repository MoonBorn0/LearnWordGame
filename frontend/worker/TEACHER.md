# İngilizce öğretmeni

Varsayılan derlemede Workers AI kapalıdır. Etkinleştirmek için frontend dizininde, Cloudflare hesabında oturum açtıktan sonra aşağıdaki akışı kullan. D1 de kullanılacaksa önce [eşitleme kılavuzuna](../CLOUD-SYNC.md) göre `ACADEMY_D1_ID` değişkenini tanımla ve veritabanı migrasyonunu uygula. Her iki özellik için aynı dağıtımda aşağıdaki yapılandırmayı kullan.

```powershell
node worker/enable-ai.mjs
npm run build:cloud
npx wrangler deploy --config .wrangler/academy.json
```

Etkinleştirdiğinde soru metni Cloudflare [Workers AI Gemma 4](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/) modeline gönderilir. Worker soruları D1'e yazmaz. Öğrencilerden gizli veri göndermemelerini iste. Her istek 2000 karakter ve 640 çıktı tokenı ile sınırlıdır. Uç nokta herkese açıktır. IP başına dakikada yaklaşık altı istek sınırı bir harcama tavanı sağlamaz. Kullanıma göre ücret doğabilir. Kişisel kullanım için Cloudflare Access ile erişimi sınırlandırabilirsin. Canlı modele bağlanmadan sınamak için `node --test worker/teacher.test.mjs` çalıştır.
