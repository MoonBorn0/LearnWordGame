import React, { useEffect, useRef, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Button, Checklist, s, type LabProps } from './LabUI';

type Item = [prompt: string, answer: number, choices: string[], reason: string];
type Section = { title: string; passage?: string; items: Item[] };

const sections: Section[] = [
  { title: 'Dil bilgisi', items: [
    ['The lab assistant made us ___ the experiment.', 2, ['to repeat', 'repeating', 'repeat', 'repeated'], 'Etken yapıda make + kişi + fiilin yalın hâli kullanılır.'],
    ['If we had taken the tram, we ___ on time yesterday.', 1, ['will arrive', 'would have arrived', 'arrive', 'are arriving'], 'Geçmişte gerçekleşmeyen koşulun sonucu would have + V3 ile kurulur.'],
    ['The lecturer, ___ book won a prize, is on leave.', 3, ['whom', 'who', 'which', 'whose'], 'Kitap öğretim üyesine ait. Whose sahiplik gösterir.'],
    ['Only after the interview ___ the final list.', 0, ['did they publish', 'they have published', 'they published', 'they publish'], 'Cümle başındaki Only after ana cümlede devrik yapı gerektirir.'],
    ['By next June, I ___ here for a full year.', 2, ['am living', 'had lived', 'will have lived', 'lived'], 'Gelecekteki belirli bir ana kadar tamamlanan süre future perfect ile anlatılır.'],
  ] },
  { title: 'Akademik kelimeler', items: [
    ['To ___ a deadline means to finish the task on time.', 0, ['meet', 'miss', 'extend', 'postpone'], 'Meet a deadline, işi son tarihe yetiştirmektir.'],
    ['Students can ___ for the grant by completing this form.', 1, ['enrol on', 'apply', 'refer', 'participate'], 'Apply for bir burs ya da programa başvurmak demektir.'],
    ['The two reports contradict each other. Their conclusions are ___.', 3, ['identical', 'unrelated', 'tentative', 'inconsistent'], 'Contradict çelişmek, inconsistent tutarsız anlamına gelir.'],
    ['We need more evidence to ___ this claim.', 2, ['undertake', 'attend', 'support', 'commute'], 'Support a claim, bir iddiayı kanıtla desteklemektir.'],
    ['The policy was revised annually. How often was it updated?', 1, ['Monthly', 'Once a year', 'Once a decade', 'Twice a week'], 'Annually yılda bir kez anlamına gelir.'],
  ] },
  { title: 'Paragraf tamamlama',
    passage: 'When our university extended library hours, it expected more students to visit. (1) ___, evening attendance barely changed. A survey revealed that many students relied (2) ___ buses that stopped running at eight. The university therefore hired a shuttle (3) ___ students could return home safely. Within a month, attendance had (4) ___ by a third. The service will continue (5) ___ the pilot ends, thanks to a new grant.',
    items: [
      ['(1)', 3, ['Consequently', 'Likewise', 'For example', 'However'], 'Beklenen artış ile gerçekleşen sonuç zıtlık oluşturur.'],
      ['(2)', 0, ['on', 'at', 'from', 'by'], 'Rely on bir şeye güvenmek veya bağımlı olmak demektir.'],
      ['(3)', 1, ['despite', 'so that', 'whereas', 'in order to'], 'So that sonrasında özne ve fiille amaç cümlesi kurulur.'],
      ['(4)', 2, ['rise', 'rose', 'risen', 'raising'], 'Had ile rise fiilinin üçüncü biçimi risen gerekir.'],
      ['(5)', 0, ['even after', 'despite', 'in case of', 'because of'], 'Hibe sayesinde hizmet deneme süreci bittikten sonra bile devam edecek.'],
    ] },
  { title: 'Okuduğunu anlama',
    passage: 'A university tested a peer mentoring scheme for visiting students. Volunteers met their mentors weekly during the first six weeks. At the end of the term, participants reported feeling more confident about speaking in class than students who had declined the invitation. Both groups, however, submitted assignments on time at similar rates. The organisers had not measured confidence before the programme began. They also noted that most volunteers had previously studied abroad. Next year, if demand exceeds capacity, places will be allocated by lottery. The research team plans to survey all applicants twice, including those who do not receive a place.',
    items: [
      ['What advantage did participants report?', 1, ['Higher marks', 'Greater confidence when speaking', 'Longer deadlines', 'More frequent travel'], 'Katılımcılar sınıfta konuşurken daha rahat hissettiklerini bildirdi.'],
      ['Which outcome was similar in both groups?', 3, ['Previous travel', 'Mentor contact', 'Speaking confidence', 'Punctual submission of work'], 'Both groups ve similar rates ödevlerin zamanında teslimini anlatıyor.'],
      ['Why is a causal conclusion difficult?', 0, ['Initial confidence was unknown.', 'Nobody completed the survey.', 'Attendance was compulsory.', 'All volunteers were new to travel.'], 'Program öncesi güven düzeyi ölçülmediği için son farkın kaynağı belirsiz.'],
      ['What does “those” in the final sentence refer to?', 2, ['Mentors', 'Organisers', 'Applicants', 'Lecturers'], 'Those who do not receive a place, yer bulamayan başvuru sahipleridir.'],
      ['When will a lottery be used?', 1, ['Every week', 'If applicants outnumber places', 'When confidence falls', 'Only if nobody applies'], 'Demand exceeds capacity, talebin mevcut kontenjanı aşmasıdır.'],
    ] },
];

const paper = sections.flatMap(section => section.items.map(item => ({ section, item })));
const writing = 'Should universities make peer mentoring compulsory for exchange students? Give your opinion, a reason, an example and a possible objection.';
const rubric = ['Görüşümü ilk paragrafta açıkça belirttim.', 'Bir gerekçe ve somut örnek verdim.', 'Karşı görüşü ele alıp yanıtladım.', 'Bağlaç, zaman ve yazım hatalarını kontrol ettim.'];

export default function Exam({ onScore }: LabProps) {
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(0);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [essay, setEssay] = useState('');
  const [checked, setChecked] = useState<boolean[]>([]);
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);
  const sent = useRef(false);
  const correct = paper.filter(({ item }, i) => answers[i] === item[1]).length;
  const score = Math.round(100 * correct / paper.length);
  const blank = paper.length - Object.keys(answers).length;
  const remaining = Math.max(0, Math.ceil((deadline - now) / 1000));
  const words = essay.match(/\S+/g)?.length || 0;

  useEffect(() => {
    if (!deadline || done) return;
    const tick = () => {
      const time = Date.now();
      setNow(time);
      if (time >= deadline) setDone(true);
    };
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [deadline, done]);

  useEffect(() => {
    if (done && !sent.current) {
      sent.current = true;
      onScore(score);
    }
  }, [done, score, onScore]);

  function go(i: number) {
    setConfirm(false);
    setIndex(i);
  }
  if (!deadline) return <View style={s.panel}>
    <Text style={s.label}>ERASMUS  /  GENEL DENEME</Text>
    <Text style={s.title}>30 dakika · 20 soru + yazma</Text>
    <Text style={s.text}>Dil bilgisi, kelime, paragraf tamamlama ve okuma bölümlerinde beşer soru var. Her doğru 5 puan. Yanlışlar puan düşürmez.</Text>
    <Text style={s.muted}>Son 10 dakikayı yazmaya ayırabilirsin. Yazma için öz değerlendirme yapacaksın. Bu bölüm puana dahil olmaz.</Text>
    <Text style={s.muted}>Genel alıştırmadır. Üniversitelerin sınav biçimleri değişebilir. Süre dolunca deneme teslim edilir. Ekrandan ayrılırsan taslağın silinir.</Text>
    <Button primary title="Süreyi başlat" action={() => {
      const time = Date.now();
      setNow(time);
      setDeadline(time + 30 * 60000);
    }} />
  </View>;

  if (done) return <View style={s.stack}>
    <View style={s.panel}>
      <Text style={s.label}>{remaining ? 'DENEME SONUCU' : 'SÜRE DOLDU'}</Text>
      <Text style={s.title}>{score} / 100</Text>
      <Text style={s.text}>{correct} doğru · {paper.length - blank - correct} yanlış · {blank} boş</Text>
      {sections.map(section => <Text key={section.title} style={s.muted}>{section.title} · {paper.filter((q,i) => q.section === section && answers[i] === q.item[1]).length} / {section.items.length}</Text>)}
    </View>
    <View style={s.panel}>
      <Text style={s.heading}>Yazma · {words} kelime</Text>
      <Text style={s.muted}>{writing}</Text>
      <Text selectable style={s.text}>{essay || 'Yanıt yazılmadı.'}</Text>
      <Text style={s.label}>Öz değerlendirme · {checked.filter(Boolean).length} / 4</Text>
      <Checklist labels={rubric} values={checked} toggle={i => setChecked(rubric.map((_, n) => n === i ? !checked[n] : checked[n]))} />
    </View>
    <Text style={s.title}>Çözümler</Text>
    {paper.map(({ item: [prompt, key, options, reason], section }, i) => <View key={i} style={s.panel}>
      {section.passage && section.items[0] === paper[i].item && <Text style={s.muted}>{section.passage}</Text>}
      <Text style={s.heading}>{i+1}. {prompt}</Text>
      {answers[i] !== key && <Text style={s.alert}>Yanıtın · {options[answers[i]] ?? 'Boş'}</Text>}
      <Text style={s.label}>Doğru · {options[key]}</Text>
      <Text style={s.text}>{reason}</Text>
    </View>)}
    <Button title="Aynı denemeyi tekrar çöz" action={() => {
      setDeadline(0); setDone(false); setChecked([]); setEssay(''); setAnswers({}); go(0); sent.current = false;
    }} />
  </View>;

  const question = paper[index];
  return <View style={s.stack}>
    <View style={s.row}>
      <Text style={s.label}>{question ? question.section.title + ' · ' + (index+1) + '/20' : 'Yazma'}</Text>
      <Text style={remaining < 120 ? s.alert : s.heading}>{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</Text>
    </View>
    {question ? <>
      {question.section.passage && <Text selectable style={s.muted}>{question.section.passage}</Text>}
      <Text style={s.heading}>{question.item[0]}</Text>
      {question.item[2].map((option, i) => <Button key={option} title={'ABCD'[i] + '  ' + option}
        active={answers[index] === i} action={() => {
          if (Date.now() >= deadline) return;
          const next = { ...answers };
          if (next[index] === i) delete next[index];
          else next[index] = i;
          setAnswers(next);
        }} />)}
    </> : <>
      <Text style={s.text}>{writing}</Text>
      <Text style={s.label}>Hedef 100–150 kelime · {words} kelime</Text>
      <TextInput accessibilityLabel="İngilizce kompozisyon" multiline value={essay} style={s.input}
        onChangeText={value => { if (Date.now() < deadline) setEssay(value); }} />
    </>}
    {question ? <Button primary title={index === paper.length - 1 ? 'Yazmaya geç' : 'Sonraki soru'} action={() => go(index + 1)} />
      : <Button primary title={confirm ? 'Teslimi onayla' : 'Teslim et · ' + blank + ' boş'} action={() => confirm ? setDone(true) : setConfirm(true)} />}
    <View style={s.row}>
      {index > 0 && <Button title="Önceki soru" action={() => go(index - 1)} />}
      {blank > 0 && <Button title={'İlk boş · ' + blank + ' boş'} action={() => go(paper.findIndex((_, i) => answers[i] === undefined))} />}
      {question && <Button title="Yazma" action={() => go(paper.length)} />}
    </View>
  </View>;
}
