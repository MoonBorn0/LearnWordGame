# Cihazlar arası eşitleme

## Yerel deneme

Cloudflare hesabı açmadan denemek için frontend dizininde `npm run preview:d1` çalıştır. Bu komut yalnızca yerel geliştirme veritabanına şema uygular. Aynı bilgisayarda iki ayrı tarayıcı profiliyle http://127.0.0.1:8791/academy adresini açıp aynı kodla eşitleyebilirsin. İlk cihazda kod oluşturup kaydet, ilerlemeyi eşitle ve ikinci cihazda kodu gir. Yerel kayıt tarayıcı adresine bağlı olduğu için önceki bir portta yapılan çalışmalar otomatik görünmez. Gerçek cihazlar arası aktarım için aşağıdaki dağıtım gerekir.

## Bulut kurulumu

Varsayılan `npm run deploy:cloud` yerel kayıtla çalışır. D1 kullanmak için frontend dizininde, oturum açtığın Cloudflare hesabında bir kez `npx wrangler d1 create academy-progress` çalıştır. Var olan veritabanın varsa doğrudan onun kimliğini kullan. [D1 komutları](https://developers.cloudflare.com/d1/wrangler-commands/)

PowerShell'de çıkan gerçek kimliği gir. İlk dağıtımda ve sonraki güncellemelerde aşağıdaki akışı kullan.

```powershell
$env:ACADEMY_D1_ID = Read-Host 'D1 database_id'
node worker/configure.mjs
npm run build:cloud
npx wrangler d1 migrations apply DB --remote --config .wrangler/academy.json
npx wrangler deploy --config .wrangler/academy.json
```

Yerelde aynı yapılandırmayla yalnızca `--local` seçeneğini kullanarak migrasyon uygula ve `npx wrangler dev --config .wrangler/academy.json` çalıştır. Üretilen yapılandırma Git dışında kalır. Eşitlemeyi açık tutmak için her dağıtımda aynı özel yapılandırmayı kullan. Varsayılan yapılandırma bu bağlamayı kaldırır. Otomatik testler için Node 22.18+ ile `node --test worker/sync.test.mjs` çalıştır.

İlk cihazda oluşturduğun 64 haneli rastgele kodu parola gibi sakla. Yeni cihazda aynı kodla eşitle. Kodu alan herkes ilgili kayda erişebilir ve yazabilir. Kod kaybolursa kurtarma yoktur. Sunucu kodun özetini ve ilerleme verilerini tutar. İlerleme uçtan uca şifrelenmez. Paylaşılan cihazlarda tarayıcı profillerini ayrı kullan. Akış, e-posta veya gerçek isim gerektirmez.

Elle eşitlemede önceki eşitlemeye kıyasla değişen alanlar aktarılır. Alan bazında daha yeni zaman damgası kazanır, eşitlikte sunucu değeri korunur. Değişim saati verilmezse eşitleme anı esas alınır. İlk bağlantıda aynı anahtarlı yerel kayıtların daha yeni sayılabileceğini unutma. Silinen anahtarlar sunucudan silinmez. Kaydın sınırı 512 KiB ve 6000 alandır. İstek hızı IP başına dakikada yaklaşık 20 işlemle sınırlıdır. [Cloudflare hız sınırlama kılavuzu](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
