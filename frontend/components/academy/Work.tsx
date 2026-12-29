import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Button, Checklist, s, type LabProps } from './LabUI';

const tasks = [
  {
    title: 'Günlük ekip toplantısı', role: 'Team lead',
    prompt: 'What did you finish yesterday? What are you working on now, and is anything blocking you?',
    hints: 'wrapped up · currently · waiting for',
    checks: ['Dün bitirdiğim işi geçmiş zamanda söyledim.', 'Bugünkü önceliğimi açıkladım.', 'Bir engeli veya ihtiyacımı belirttim.'],
    example: 'Yesterday I fixed the login issue and added a regression test. Today I’m reviewing the new dashboard. I’m waiting for access to staging before I can verify the charts.',
  },
  {
    title: 'GitHub hata bildirimi', role: 'Maintainer',
    prompt: 'When I export a report, I get a blank PDF. I’m using the latest version. Can you help?',
    hints: 'reproduce · steps · as a workaround',
    checks: ['Sorunu anladığımı kibarca belirttim.', 'Tekrarlamak için sürüm ve adım bilgisi istedim.', 'Geçici bir çözüm veya sonraki adımı sundum.'],
    example: 'Thanks for reporting this. Could you share your browser version and the steps you followed so I can reproduce the issue? As a workaround, please try exporting the report as a CSV file.',
  },
  {
    title: 'Kod inceleme', role: 'Developer',
    prompt: 'My pull request fetches all orders on every page load. Do you see any performance issues?',
    hints: 'as the dataset grows · could we · pagination',
    checks: ['Büyüyen veriyle oluşacak riski açıkladım.', 'Somut bir teknik öneri sundum.', 'Saygılı ve iş birliğine açık bir dil kullandım.'],
    example: 'Thanks for the update. Fetching every order could slow down the page as the dataset grows. Could we add server-side pagination and measure the initial load time again?',
  },
  {
    title: 'Canlı ortamda kesinti', role: 'Product manager',
    prompt: 'The checkout page is timing out after the release. How does this affect customers and what happens next?',
    hints: 'affected · rolling back · next update',
    checks: ['Kullanıcı etkisini teknik olmayan dille anlattım.', 'Aldığımız önlemi açıkladım.', 'Bir sonraki bilgilendirme zamanını verdim.'],
    example: 'Some customers cannot complete their purchases. We are rolling back to the previous version while we investigate. I’ll send another update in fifteen minutes, even if we are still investigating.',
  },
  {
    title: 'Pull request açıklaması', role: 'Reviewer',
    prompt: 'Please explain why you changed the search logic, how it works now and how I can test it.',
    hints: 'used to · now · to verify',
    checks: ['Eski davranıştaki sorunu anlattım.', 'Yeni davranışı tanımladım.', 'Tekrarlanabilir bir test ve beklenen sonucu yazdım.'],
    example: 'Search used to ignore products with uppercase names. It now compares both strings in lowercase. To verify this, add a product called Atlas and search for atlas. The product should appear in the results.',
  },
  {
    title: 'Teknik mülakat', role: 'Interviewer',
    prompt: 'Tell me about a difficult bug you fixed. What did you personally do, and how did you know the fix worked?',
    hints: 'noticed · traced · confirmed',
    checks: ['Sorunun bağlamını anlattım.', 'Kendi katkımı somut bir eylemle açıkladım.', 'Sonucu nasıl doğruladığımı belirttim.'],
    example: 'We noticed that users sometimes received duplicate receipts. I traced the problem to a retry that created a second order. I added an idempotency key and confirmed that repeated requests produced only one receipt in our integration tests.',
  },
  {
    title: 'Kapsam pazarlığı', role: 'Client',
    prompt: 'Can we include dark mode in Friday’s release without moving the deadline?',
    hints: 'trade-off · alternatively · would you prefer',
    checks: ['Süre kısıtını açıkladım.', 'İki gerçekçi seçenek sundum.', 'Karşı taraftan bir tercih istedim.'],
    example: 'To meet Friday’s deadline, we could ship dark mode for the dashboard only. Alternatively, we could release the full theme next week after accessibility testing. Which option would you prefer?',
  },
  {
    title: 'Teknik doküman', role: 'New teammate',
    prompt: 'The guide says “Results are paginated. Pass the next cursor to fetch the following page. A missing cursor indicates the end.” How do I get all results?',
    hints: 'first · then · stop when',
    checks: ['İlk isteği nasıl yapacağını söyledim.', 'Sonraki istekte cursor değerini kullanmasını anlattım.', 'Döngünün ne zaman biteceğini açıkladım.'],
    example: 'First, request the first page without a cursor. Save the results and pass the returned cursor to the next request. Repeat this process and stop when the response no longer includes a cursor.',
  },
  {
    title: 'Commit mesajı', role: 'Maintainer',
    prompt: 'You fixed a bug where clicking Save twice created two invoices. Write a short commit subject using an imperative verb, followed by a sentence explaining the fix.',
    hints: 'Prevent · duplicate · pending',
    checks: ['Başlığı emir kipiyle başlattım.', 'Çift fatura sorununu açıkça adlandırdım.', 'Düzeltmeyi ayrı bir cümleyle anlattım.'],
    example: 'Prevent duplicate invoices on double click\n\nDisable the Save button while the first request is pending.',
  },
];

export default function Work({ onScore }: LabProps) {
  const [index, setIndex] = useState<number>();
  const [draft, setDraft] = useState('');
  const [review, setReview] = useState(false);
  const [checks, setChecks] = useState<boolean[]>([]);
  const [saved, setSaved] = useState(false);
  function open(next?: number) {
    setIndex(next); setDraft(''); setReview(false); setSaved(false); setChecks([]);
  }
  if (index === undefined) return <View style={s.stack}>
    <Text style={s.title}>İş yerinde İngilizce</Text>
    <Text style={s.muted}>İngilizce yanıtını yaz, örnekle karşılaştır ve üç ölçütle kendini değerlendir. Sadece puanını kaydedersin. Senaryo değiştirince taslak silinir.</Text>
    {tasks.map((task, i) => <Button key={task.title} title={String(i+1).padStart(2,'0') + '   ' + task.title} action={() => open(i)} />)}
  </View>;
  const task = tasks[index];
  const words = draft.match(/[a-z]+(?:['’][a-z]+)?/gi)?.length || 0;
  const score = Math.round(100 * checks.filter(Boolean).length / task.checks.length);
  return <View style={s.stack}>
    <Text style={s.title}>{task.title}</Text>
    <View style={s.panel}>
      <Text style={s.label}>{task.role}</Text>
      <Text selectable style={s.text}>{task.prompt}</Text>
      <Text style={s.muted}>İpucu · {task.hints}</Text>
    </View>
    <Text style={s.label}>Yanıtın · {words} kelime</Text>
    {review ? <>
      <Text selectable style={s.text}>{draft}</Text>
      <View style={s.panel}>
        <Text style={s.label}>Örnek yanıt</Text>
        <Text selectable style={s.text}>{task.example}</Text>
      </View>
      <Text style={s.heading}>Öz değerlendirme · %{score}</Text>
      {saved ? <>
        <Text style={s.label}>Puan kaydedildi.</Text>
        <Button primary title="Sonraki senaryo" action={() => open((index + 1) % tasks.length)} />
      </> : <>
        <Text style={s.muted}>Yanıtında karşıladığın ölçütleri işaretle. Puan seçtiklerine göre hesaplanır. Otomatik dil kontrolü yapılmaz.</Text>
        <Checklist labels={task.checks} values={checks} toggle={i => setChecks(task.checks.map((_, n) => n === i ? !checks[n] : checks[n]))} />
        <Button primary title="Puanımı kaydet" action={() => { setSaved(true); onScore(score); }} />
        <Button title="Yanıtımı düzenle" action={() => { setReview(false); setChecks([]); }} />
      </>}
    </> : <>
      <TextInput multiline style={s.input} value={draft} onChangeText={setDraft} accessibilityLabel="İngilizce yanıt" maxLength={3000} />
      <Button primary disabled={words < 5} title={words < 5 ? 'En az 5 kelime yaz' : 'Örnekle karşılaştır'} action={() => setReview(true)} />
    </>}
    <Button title="Senaryolara dön" action={() => open()} />
  </View>;
}
