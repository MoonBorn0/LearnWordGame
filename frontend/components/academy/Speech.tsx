import React, { useEffect, useRef, useState } from 'react';
import { Platform, Text, TextInput, View } from 'react-native';
import { Button, s, type LabProps } from './LabUI';

const dialogues = [
  ['Kampüs', 'The library closes at six on Fridays.', 'Kütüphane cuma günleri altıda kapanır.', 'closes · Son hecedeki z sesini duy.'],
  ['Başvuru', 'Please attach a copy of your passport.', 'Lütfen pasaportunun bir kopyasını ekle.', 'attach · İkinci heceyi vurgula.'],
  ['Ders kaydı', 'Could you help me change my course schedule?', 'Ders programımı değiştirmeme yardım eder misin?', 'Could you · Hızlı konuşmada iki kelimeyi birlikte dinle.'],
  ['Sunum', 'Our findings suggest that regular practice improves recall.', 'Bulgularımız düzenli çalışmanın hatırlamayı geliştirdiğine işaret ediyor.', 'suggest · Vurguyu ikinci heceye taşı.'],
  ['Mülakat', 'I hope to gain experience in a multicultural team.', 'Çok kültürlü bir ekipte deneyim kazanmayı umuyorum.', 'experience · İkinci heceyi vurgula.'],
  ['Akademik tartışma', 'Although the evidence is limited, the results deserve further attention.', 'Kanıtlar sınırlı olsa da sonuçlar daha fazla ilgiyi hak ediyor.', 'limited · Virgülde kısa bir duraklama yap.'],
  ['Kod inceleme', 'Could you review my changes before lunch?', 'Öğle yemeğinden önce değişikliklerimi inceleyebilir misin?', 'review · İkinci heceyi vurgula.'],
  ['Ekip toplantısı', 'We fixed the issue and added a test.', 'Sorunu düzelttik ve bir test ekledik.', 'fixed · Sözcük sonundaki t sesini atlama.'],
  ['Veri', 'The query returns a list of active users.', 'Sorgu etkin kullanıcıların listesini döndürür.', 'query · Başlangıçtaki k ve w seslerini birleştir.'],
  ['Sürüm', 'We need to roll back the latest release.', 'Son sürümü geri almamız gerekiyor.', 'release · İkinci heceyi vurgula.'],
  ['Planlama', 'Can we meet the deadline without changing the scope?', 'Kapsamı değiştirmeden teslim tarihine yetişebilir miyiz?', 'deadline · İlk heceyi vurgula.'],
  ['Kesinti raporu', 'The service recovered after we increased the connection timeout.', 'Bağlantı zaman aşımı süresini artırınca servis düzeldi.', 'recovered · İkinci heceyi vurgula.'],
];

type Recognition = {
  lang: string;
  start: () => void;
  abort: () => void;
  onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: () => void;
  onend: () => void;
};
type BrowserSpeech = {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const tokens = (text: string) => text.toLowerCase().match(/[a-z]+/g) || [];

// Word edit distance penalizes omissions, substitutions and extra words.
function match(expected: string, heard: string) {
  const a = tokens(expected);
  const b = tokens(heard);
  let costs = Array.from({ length: b.length + 1 }, (_, j) => j);
  a.forEach((word, i) => {
    const next = [i + 1];
    b.forEach((other, j) => {
      next.push(Math.min(costs[j+1] + 1, next[j] + 1, costs[j] + Number(word !== other)));
    });
    costs = next;
  });
  return Math.max(0, Math.round(100 * (1 - costs[b.length] / a.length)));
}

export default function Speech({ onScore }: LabProps) {
  const [index, setIndex] = useState(0);
  const [slow, setSlow] = useState(false);
  const [draft, setDraft] = useState('');
  const [show, setShow] = useState(false);
  const [score, setScore] = useState<number>();
  const [heard, setHeard] = useState('');
  const [recording, setRecording] = useState(false);
  const [warning, setWarning] = useState('');
  const [played, setPlayed] = useState(false);
  const [topic, text, tr, tip] = dialogues[index];
  const browser = Platform.OS === 'web' && typeof window !== 'undefined' ? window : undefined;
  const api = browser as BrowserSpeech | undefined;
  const Recognizer = api?.SpeechRecognition ?? api?.webkitSpeechRecognition;
  const speaker = browser?.speechSynthesis;
  const canPlay = !!speaker && typeof SpeechSynthesisUtterance !== 'undefined';
  const mic = useRef<Recognition | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);

  function stopListening() {
    const session = mic.current;
    mic.current = null;
    session?.abort();
    setRecording(false);
  }
  useEffect(() => () => {
    const session = mic.current;
    mic.current = null;
    session?.abort();
    if (utterance.current) {
      utterance.current = null;
      speaker?.cancel();
    }
  }, [speaker]);

  function play() {
    if (!canPlay || !speaker) return;
    setWarning('');
    utterance.current = null;
    speaker.cancel();
    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = 'en-US';
    voice.rate = slow ? 0.7 : 1;
    utterance.current = voice;
    voice.onend = () => {
      if (utterance.current === voice) { setPlayed(true); utterance.current = null; }
    };
    voice.onerror = () => {
      if (utterance.current === voice) {
        setWarning('Ses oynatılamadı. Cümleyi açıp sesli okuyabilirsin.');
        utterance.current = null;
      }
    };
    speaker.speak(voice);
  }

  function listen() {
    if (!Recognizer || mic.current) return;
    utterance.current = null;
    speaker?.cancel();
    setHeard(''); setWarning('');
    const error = 'Konuşma algılanamadı. Mikrofon iznini ve bağlantını kontrol et veya metni sesli oku.';
    try {
      const recognition = new Recognizer();
      mic.current = recognition;
      recognition.lang = 'en-US';
      recognition.onresult = event => {
        if (mic.current === recognition) setHeard(event.results[0]?.[0]?.transcript || '');
      };
      recognition.onerror = () => { if (mic.current === recognition) setWarning(error); };
      recognition.onend = () => {
        if (mic.current === recognition) { mic.current = null; setRecording(false); }
      };
      setRecording(true);
      recognition.start();
    } catch {
      mic.current = null; setRecording(false); setWarning(error);
    }
  }

  function move(i: number) {
    stopListening();
    utterance.current = null;
    speaker?.cancel();
    setIndex(i); setDraft(''); setScore(undefined); setHeard('');
    setWarning(''); setShow(false); setPlayed(false);
  }
  return <View style={s.stack}>
    <Text style={s.label}>DİNLE VE SÖYLE · {index + 1} / {dialogues.length}</Text>
    <Text style={s.title}>{topic}</Text>
    {canPlay ? <>
      <Button primary title={played ? 'Yeniden dinle' : 'İngilizce cümleyi dinle'} disabled={recording} action={play} />
      <Button title="Yavaş oynat" active={slow} action={() => setSlow(!slow)} />
    </> : <Text style={s.alert}>Ses desteği bulunamadı. Cümleyi açıp yüksek sesle oku veya ses destekli bir tarayıcıda dene.</Text>}
    {!show && canPlay && <>
      <Text style={s.text}>Duyduğunu yaz. Puan kelime sırası ve doğruluğuna göre hesaplanır. Büyük harfler ve noktalama sayılmaz.</Text>
      <TextInput multiline accessibilityLabel="Duyduğun cümle" style={s.input} value={draft} onChangeText={setDraft} maxLength={400} autoCorrect={false} />
      <Button title="Dikteyi değerlendir" primary disabled={!played || !tokens(draft).length} action={() => {
        const result = match(text, draft);
        setShow(true); setScore(result); onScore(result);
      }} />
    </>}
    {!show ? <Button title="Puan almadan metni aç" action={() => setShow(true)} /> : <>
      <View style={s.panel}>
        {score !== undefined && <>
          <Text style={s.label}>Dikte · %{score}</Text>
          <Text style={s.muted}>Yanıtın · {draft}</Text>
        </>}
        <Text selectable style={s.heading}>{text}</Text>
        <Text style={s.muted}>{tr}</Text>
        <Text style={s.label}>{tip}</Text>
      </View>
      {Recognizer ? <>
        <Text style={s.muted}>Mikrofonu açarsan tarayıcın sesi tanıma hizmetine iletebilir. Uygulama sesini kaydetmez. Kelime eşleşmesi telaffuz puanı değildir.</Text>
        <Button title={recording ? 'Dinlemeyi iptal et' : 'Mikrofonla tekrar et'} action={recording ? stopListening : listen} />
        {!!heard && <Text style={s.text}>Algılanan · {heard}{'\n'}Kelime eşleşmesi · %{match(text, heard)}</Text>}
      </> : <Text style={s.muted}>Konuşma tanıma desteklenmiyor. Cümleyi yüksek sesle tekrar et, vurguları örnekle karşılaştır.</Text>}
    </>}
    {!!warning && <Text accessibilityLiveRegion="polite" style={s.alert}>{warning}</Text>}
    <View style={s.row}>
      <Button title="Önceki" action={() => move((index + dialogues.length - 1) % dialogues.length)} />
      <Button title="Sonraki" action={() => move((index + 1) % dialogues.length)} />
    </View>
    <Button title={index < 6 ? 'Mesleki İngilizceye geç' : 'Erasmus cümlelerine geç'} action={() => move(index < 6 ? 6 : 0)} />
  </View>;
}
