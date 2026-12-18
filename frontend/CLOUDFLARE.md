# Akademi ve Cloudflare Workers

Akademi ekranı `/academy` adresinde açılır. Erasmus bölümü genel İngilizce çalışması içindir. Belirli bir üniversitenin resmî sınavını veya puanlama sistemini temsil etmez.

Mesleki İngilizce bölümünde 12 konuda 144 kelime ve ifade bulunur. Bir konu seçip karttaki İngilizce cümleyi oku, ardından anlamı ve Türkçe çeviriyi aç. Konu testi ile 12 ifadeyi çalışabilir veya karma teste geçebilirsin. Karma test her konudan bir ifade seçer. Her konuda önce denenmemiş, sonra yanlış veya boş bırakılmış ifadeler gelir. İlerleme sadece tamamladığın testlerde güncellenir.

Erasmus mini denemesi dört konudan üçer soru içerir. Süre bitince boşlar dahil tüm cevaplar değerlendirilir. Konu çalışmasında süre yoktur. Konular düğmesiyle turdan erken çıkarsan o tur kaydedilmez. Her soru için son tamamlanan turdaki sonuç saklanır. Konuklar aynı tarayıcı profilinde ortak ilerleme kullanır. Tarayıcı verilerini silmek bu geçmişi kaldırır.

## Seviye ilerlemesi

İki bölümde birbirinden bağımsız dörder seviye vardır. Her seviyede son yanıtı doğru olan farklı sorular sayılır. En az %80 başarıyla bir sonraki seviye açılır. Erasmus için 12 soruda 10, mesleki İngilizce için 36 ifadede 29 doğru gerekir. Seviye testi 12 dakika ve 12 sorudur. Mesleki İngilizcede her turda üç konudan dörder ifade gelir. Konu testleri ve serbest çalışma da hedefe sayılır. Tamamlanan seviyeler tekrar sırasında kapanmaz. Bunlar uygulama içi aşamalardır, resmî dil yeterliği ölçmez.

Seviye testlerini Node.js 22.18 veya daha yeni sürümle frontend dizininde `node --test scripts/levels.test.mjs` komutuyla çalıştırabilirsin.

## Çalıştırma

Node.js 22 LTS veya daha yeni bir sürümle depo kökünden çalıştır.

```sh
cd frontend
npm ci
npm run preview:cloud
```

Önizleme için terminaldeki yerel adresi aç. Yayımlamadan kontrol etmek için `npm run build:cloud` ve ardından `npx wrangler deploy --dry-run` çalıştır.

## Yayımlama

Cloudflare hesabında oturum açtıktan sonra frontend dizininde çalıştır.

```sh
npx wrangler login
npm run deploy:cloud
```

Workers Builds kullanıyorsan kök dizini `frontend`, derleme komutunu `npm run build:cloud`, dağıtım komutunu `npx wrangler deploy` olarak ayarla. Çıktı `dist`, Worker adı `learnwordgame-academy`. [Cloudflare statik dosya kılavuzu](https://developers.cloudflare.com/workers/static-assets/get-started/)

Varsayılan derleme Akademi ve mevcut demo girişini sunar. ASP.NET ve veritabanı bu Worker'a dahil değildir. Gerçek hesap işlemleri için API'yi ayrı bir HTTPS adresinde barındır ve derleme ortamına `EXPO_PUBLIC_API_URL_WEB` ekle. PowerShell örneği `$env:EXPO_PUBLIC_API_URL_WEB = 'https://api.example.org'`. Yerel .env dosyaları bulut derlemesinde yüklenmez. EXPO_PUBLIC değişkenleri tarayıcıdan okunabildiği için gizli anahtar koyma. API bağlandığında da Akademi ilerlemesi cihazda kalır.
