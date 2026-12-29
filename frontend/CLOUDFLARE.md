# Akademi ve Cloudflare Workers

Akademi ekranı `/academy` adresinde açılır. Erasmus bölümü genel İngilizce çalışması içindir. Belirli bir üniversitenin resmî sınavını veya puanlama sistemini temsil etmez.

Mesleki İngilizce bölümünde 22 konuda 264 kelime ve ifade bulunur. Bir konu seçip karttaki İngilizce cümleyi oku, ardından anlamı ve Türkçe çeviriyi aç. Konu testi ile 12 ifadeyi çalışabilir veya karma teste geçebilirsin. Serbest karma test 12 farklı konudan birer ifade seçer. Her konuda önce denenmemiş, sonra yanlış veya boş bırakılmış ifadeler gelir. İlerleme sadece tamamladığın testlerde güncellenir.

Erasmus mini denemesi dört konudan üçer soru içerir. Süre bitince boşlar dahil tüm cevaplar değerlendirilir. Konu çalışmasında süre yoktur. Konular düğmesiyle turdan erken çıkarsan o tur kaydedilmez. Her soru için son tamamlanan turdaki sonuç saklanır. Konuklar aynı tarayıcı profilinde ortak ilerleme kullanır. Tarayıcı verilerini silmek bu geçmişi kaldırır.

## Seviye ilerlemesi

İki bölümde birbirinden bağımsız altışar çalışma aşaması vardır (A1, A2, B1, B2, C1, C2). 18 soruluk başlangıç testinde her aşamadan üç soru gelir. En az iki doğruya ulaşamadığın ilk aşama önerilir. Başarılan önceki aşamalar açılır. Daha önce açılmış aşamalar korunur. Her seviyede son yanıtı doğru olan farklı sorular sayılır. En az %80 başarıyla bir sonraki seviye açılır. Erasmus için 12 soruda 10 doğru gerekir. Mesleki İngilizcede 1-4. seviyeler 48 ifadeden 39, 5-6. seviyeler 36 ifadeden 29 doğru gerektirir. Seviye testi 12 dakika ve 12 sorudur. Mesleki İngilizcede ilk dört seviyede 4 konunun her birinden üçer, son iki seviyede 3 konunun her birinden dörder ifade gelir. Konu testleri ve serbest çalışma da hedefe sayılır. Tamamlanan seviyeler tekrar sırasında kapanmaz. Bunlar uygulama içi aşamalardır, resmî dil yeterliği ölçmez.

## Günlük çalışma

Günlük hedef 12 sorudur. Yanlışlar 10 dakika sonra, doğrular 1, 3, 7, 14 ve 30 günlük aralıklarla tekrar edilir. Erken tekrar aralığı uzatmaz. Eski sürümde çözülen sorular ilk tekrar için hazır kabul edilir. Bir deneme veya konu turu tamamlandığında doğru başına 5 XP kazanılır. Oyun, dikte, senaryo ve genel denemede 100 üzerinden her 5 puan için yaklaşık 1 XP verilir.

Genel deneme 30 dakikada 20 çoktan seçmeli soru ve öz değerlendirmeli bir yazma çalışması içerir. İş İngilizcesinde dokuz yazılı senaryo vardır. Dikte ve sesli tekrar tarayıcının ses desteğine bağlıdır. Mikrofon isteğe bağlıdır. Konuşma tanıma, telaffuz yeterliği puanlamaz.

## Bulut seçenekleri

Varsayılan kurulumda çalışma kayıtları cihazda kalır. D1 için [eşitleme rehberini](CLOUD-SYNC.md), Workers AI için [öğretmen rehberini](worker/TEACHER.md) izle. Her ikisini birlikte kullanacaksan D1 kimliğini tanımladıktan sonra AI yapılandırmasını üret ve aynı dosyayla migrasyon ve dağıtım yap. Bu durumda aşağıdaki varsayılan dağıtım komutu yerine özel yapılandırmayı kullan. Öğretmen kapalıyken mesleki sözlük kullanılabilir.

Node.js 22.18 veya daha güncel bir sürümde frontend dizininde `node --test scripts/*.test.mjs worker/*.test.mjs` ile kontrolleri çalıştır.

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

Varsayılan derleme Akademi ve mevcut demo girişini sunar. ASP.NET ve veritabanı bu Worker'a dahil değildir. Gerçek hesap işlemleri için API'yi ayrı bir HTTPS adresinde barındır ve derleme ortamına `EXPO_PUBLIC_API_URL_WEB` ekle. PowerShell örneği `$env:EXPO_PUBLIC_API_URL_WEB = 'https://api.example.org'`. Yerel .env dosyaları bulut derlemesinde yüklenmez. EXPO_PUBLIC değişkenleri tarayıcıdan okunabildiği için gizli anahtar koyma. Akademi ilerlemesinin cihazlar arasında aktarımı için ayrı D1 yapılandırması gerekir.
