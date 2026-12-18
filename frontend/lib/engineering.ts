import type { Question } from './practice';

type Entry = [term: string, meaning: string, example: string, translation: string];

export type Word = Question & { term: string; context: string };

function vocabulary(topic: string, entries: Entry[]): Word[] {
  return entries.map(([term, meaning, context, explanation], i) => ({
    id: 'dev-en:' + term,
    term, topic, context, explanation,
    prompt: '“' + term + '” bu cümlede ne anlama geliyor?',
    choices: [meaning, ...[1, 4, 7].map(offset => entries[(i + offset) % entries.length][1])],
  }));
}

export const engineering = [
  ...vocabulary('Ekip ve proje yönetimi', [
    ['requirement', 'gereksinim', 'Offline access is a key requirement for this app.', 'Çevrimdışı erişim bu uygulama için temel bir gereksinim.'],
    ['scope', 'kapsam', 'Is the mobile app within the scope of this release?', 'Mobil uygulama bu sürümün kapsamında mı?'],
    ['deadline', 'son teslim tarihi', 'Can we meet the deadline without cutting tests?', 'Testleri azaltmadan son teslim tarihine yetişebilir miyiz?'],
    ['estimate', 'süre tahmini', 'Could you give me a rough estimate for this task?', 'Bu işin ne kadar süreceğini kabaca tahmin edebilir misin?'],
    ['blocker', 'ilerlemeyi durduran engel', 'Our only blocker is missing access to the repository.', 'İlerlememizi engelleyen tek şey kod deposuna erişimimizin olmaması.'],
    ['workaround', 'geçici çözüm', 'As a workaround, export the report as a CSV file.', 'Geçici çözüm olarak raporu CSV dosyası şeklinde dışa aktar.'],
    ['backlog', 'bekleyen işler listesi', 'Let’s add this feature to the backlog.', 'Bu özelliği bekleyen işler listesine ekleyelim.'],
    ['stakeholder', 'paydaş', 'Each stakeholder reviewed the prototype.', 'Her paydaş prototipi inceledi.'],
    ['trade-off', 'iki hedef arasında verilen ödün', 'There is a trade-off between speed and memory usage.', 'Hızdan kazanmak için bellek kullanımından ödün vermek gerekebilir.'],
    ['clarify', 'netleştirmek', 'Could you clarify what happens when the form is empty?', 'Form boşken ne olacağını netleştirebilir misin?'],
    ['follow up', 'konuyu takip etmek', 'I’ll follow up with the design team tomorrow.', 'Yarın tasarım ekibiyle görüşüp konuyu takip edeceğim.'],
    ['acceptance criteria', 'kabul ölçütleri', 'The ticket lists three acceptance criteria.', 'İş kaydında üç kabul ölçütü belirtiliyor.'],
  ]),
  ...vocabulary('Git ve kod inceleme', [
    ['repository', 'kod deposu', 'Clone the repository before running the tests.', 'Testleri çalıştırmadan önce kod deposunu klonla.'],
    ['branch', 'geliştirme dalı', 'Create a separate branch for the fix.', 'Düzeltme için ayrı bir geliştirme dalı oluştur.'],
    ['commit', 'kaydedilmiş değişiklik kümesi', 'The last commit fixed the login bug.', 'Son kaydedilen değişiklikler giriş hatasını düzeltti.'],
    ['merge', 'değişiklikleri birleştirmek', 'Please merge the branch after the tests pass.', 'Testler geçtikten sonra dalı birleştirir misin?'],
    ['pull request', 'kod değişikliklerini birleştirme isteği', 'I opened a pull request for the new login page.', 'Yeni giriş sayfası için bir birleştirme isteği açtım.'],
    ['merge conflict', 'birleştirme çakışması', 'We edited the same line and got a merge conflict.', 'Aynı satırı düzenlediğimiz için birleştirme çakışması yaşadık.'],
    ['revert', 'bir değişikliği geri almak', 'We had to revert the last commit.', 'Son değişikliği geri almak zorunda kaldık.'],
    ['refactor', 'davranışı koruyarak kodu yeniden düzenlemek', 'Let’s refactor this method to make it easier to read.', 'Okunmasını kolaylaştırmak için bu metodu davranışını değiştirmeden düzenleyelim.'],
    ['readability', 'okunabilirlik', 'Shorter functions improve readability here.', 'Burada daha kısa fonksiyonlar okunabilirliği artırır.'],
    ['redundant', 'gereksiz veya tekrarlı', 'This check is redundant because the input is already validated.', 'Girdi zaten doğrulandığı için bu kontrol gereksiz.'],
    ['approve', 'onaylamak', 'I can approve the change once you add a test.', 'Bir test eklediğinde değişikliği onaylayabilirim.'],
    ['address feedback', 'geri bildirimi ele almak', 'Please address feedback from the reviewer before merging.', 'Birleştirmeden önce incelemeyi yapan kişinin geri bildirimini ele al.'],
  ]),
  ...vocabulary('Hata ayıklama ve test', [
    ['reproduce', 'hatayı yeniden oluşturmak', 'Can you reproduce the issue on Android?', 'Sorunu Android’de yeniden oluşturabiliyor musun?'],
    ['root cause', 'sorunun temel nedeni', 'A missing configuration file was the root cause.', 'Sorunun temel nedeni eksik bir yapılandırma dosyasıydı.'],
    ['stack trace', 'çağrı yığını dökümü', 'The stack trace shows where the exception occurred.', 'Çağrı yığını dökümü istisnanın nerede oluştuğunu gösteriyor.'],
    ['edge case', 'sınır durumu', 'An empty list is an edge case worth testing.', 'Boş liste test edilmeye değer bir sınır durumu.'],
    ['regression', 'önceden çalışan işlevin bozulması', 'The latest update introduced a regression in search.', 'Son güncelleme önceden çalışan arama işlevini bozdu.'],
    ['flaky test', 'aynı koşullarda tutarsız sonuç veren test', 'A flaky test sometimes fails even when the code stays the same.', 'Tutarsız bir test kod aynı kalsa bile bazen başarısız olur.'],
    ['test coverage', 'test kapsamı', 'We increased test coverage for the payment module.', 'Ödeme modülünün test kapsamını artırdık.'],
    ['assertion', 'beklenen koşulu denetleyen ifade', 'The assertion failed because the result was null.', 'Sonuç null olduğu için beklenen koşul sağlanmadı.'],
    ['breakpoint', 'hata ayıklama durak noktası', 'Set a breakpoint before the loop.', 'Döngüden önce bir durak noktası koy.'],
    ['memory leak', 'bellek sızıntısı', 'The profiler revealed a memory leak in the image viewer.', 'Performans analiz aracı görsel görüntüleyicide bir bellek sızıntısı ortaya çıkardı.'],
    ['race condition', 'işlem sırasına bağlı yarış durumu', 'Two simultaneous writes triggered a race condition.', 'Eşzamanlı iki yazma işlemi bir yarış durumuna yol açtı.'],
    ['expected behavior', 'beklenen davranış', 'Describe the expected behavior in your bug report.', 'Hata raporunda beklenen davranışı açıkla.'],
  ]),
  ...vocabulary('API ve canlı ortam', [
    ['endpoint', 'API uç noktası', 'This endpoint returns the current user’s profile.', 'Bu uç nokta mevcut kullanıcının profilini döndürür.'],
    ['payload', 'iletilen asıl veri', 'The request payload contains an order ID.', 'İstekle gönderilen veride bir sipariş kimliği var.'],
    ['authentication', 'kimlik doğrulama', 'Authentication confirms who you are.', 'Kimlik doğrulama kim olduğunu teyit eder.'],
    ['authorization', 'yetkilendirme', 'Authorization determines which files you can edit.', 'Yetkilendirme hangi dosyaları düzenleyebileceğini belirler.'],
    ['latency', 'gecikme süresi', 'Caching reduced average latency by 30 milliseconds.', 'Önbellekleme ortalama gecikme süresini 30 milisaniye azalttı.'],
    ['throughput', 'birim zamanda işlenen iş miktarı', 'We measure throughput in requests per second.', 'İşlem kapasitesini saniyede işlenen istek sayısıyla ölçüyoruz.'],
    ['timeout', 'zaman aşımı', 'The client reported a timeout after ten seconds.', 'İstemci on saniye sonra zaman aşımı bildirdi.'],
    ['deploy', 'uygulamayı ortama kurmak', 'We deploy the app to a test server first.', 'Uygulamayı önce bir test sunucusuna kuruyoruz.'],
    ['staging environment', 'canlıya geçiş öncesi deneme ortamı', 'Verify the fix in the staging environment.', 'Düzeltmeyi canlıya geçiş öncesi deneme ortamında doğrula.'],
    ['production', 'canlı ortam', 'The bug only occurs in production.', 'Hata yalnızca canlı ortamda ortaya çıkıyor.'],
    ['roll back', 'önceki sürüme dönmek', 'We need to roll back to the previous release.', 'Önceki sürüme dönmemiz gerekiyor.'],
    ['outage', 'hizmet kesintisi', 'The outage affected users in Europe.', 'Hizmet kesintisi Avrupa’daki kullanıcıları etkiledi.'],
  ]),
];
