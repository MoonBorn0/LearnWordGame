import React, { useEffect, useState } from 'react';
import { Platform, TextInput, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import Ionicons from '@expo/vector-icons/Ionicons';
import { palette as p, typography as t } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { english, type Question } from '@/lib/practice';

import { engineering, type Word } from '@/lib/engineering';
import { bands, placement, balancedQuiz, curriculum, progress, retainLevels, type History } from '@/lib/levels';

import { record, dueItems } from '@/lib/review';

import { getCloudFeatures, syncProgress, createSyncCode } from '@/lib/sync';

import Games from '@/components/academy/Games';
import Teacher from '@/components/academy/Teacher';
import Work from '@/components/academy/Work';
import Speech from '@/components/academy/Speech';
import Exam from '@/components/academy/Exam';
import Dashboard from '@/components/academy/Dashboard';

const labs = [
  { id: 'games', label: 'Kelime oyunları', detail: 'Eşleştir, cümle kur, boşluk doldur veya zamana karşı yarış.', Screen: Games },
  { id: 'exam', label: 'Erasmus denemesi', detail: '30 dakika · 20 soru ve yazma çalışması', Screen: Exam },
  { id: 'work', label: 'İş İngilizcesi', detail: '9 senaryo · İngilizce yanıt yaz ve değerlendir', Screen: Work },
  { id: 'speech', label: 'Dinleme ve konuşma', detail: '12 cümle · Dikte ve sesli tekrar', Screen: Speech },
];

const paths = curriculum(english, engineering);

const tracks = [
  { name: 'Erasmus', bank: english, icon: 'airplane-outline' },
  { name: 'Mesleki İngilizce', bank: engineering, icon: 'code-slash-outline' },
] as const;
type Session = {
  title: string;
  items: Question[];
  answers: (string | null)[];
  index: number;
  deadline?: number;
  placement?: boolean;
  done?: boolean;
};

function shuffled<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function Action({ label, onPress, primary = false }: {
  label: string; onPress: () => void; primary?: boolean;
}) {
  return <Pressable accessibilityRole="button" onPress={onPress}
    style={({ pressed }) => [s.action, primary && { backgroundColor: p.accent }, pressed && s.pressed]}>
    <Text style={[t.button, { color: primary ? p.background : p.text }]}>{label}</Text>
  </Pressable>;
}

export default function Academy() {
  const { user } = useAuth();
  const key = 'academy_v1_' + Array.from(user?.userName || '').map(c => c.codePointAt(0)).join('-');
  return <Workspace key={key} storageKey={key} />;
}

function Workspace({ storageKey }: { storageKey: string }) {
  const { isAuthenticated } = useAuth();
  const [teacher, setTeacher] = useState(false);
  const [lab, setLab] = useState<typeof labs[number]>();
  const [home, setHome] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [features, setFeatures] = useState({ sync: false, ai: false });
  useEffect(() => {
    if (Platform.OS === 'web') getCloudFeatures().then(setFeatures);
  }, []);
  const [track, setTrack] = useState(0);
  const [chosen, setChosen] = useState<number>();
  const [deck, setDeck] = useState<Word[]>();
  const [history, setHistory] = useState<History>({});
  const onScore = React.useCallback((score: number) => {
    if (!lab) return;
    const key = 'score:' + lab.id + ':' + Date.now();
    setHistory(h => ({ ...h, [key]: score }));
  }, [lab]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [game, setGame] = useState<Session>();
  const [now, setNow] = useState(Date.now);
  const levels = progress(paths[track], history);
  const active = levels.findIndex(l => !l.complete);
  const index = chosen ?? (active < 0 ? levels.length - 1 : active);
  const level = levels[index];
  const bank = level?.questions ?? tracks[track].bank;
  const topics = [...new Set(bank.map(q => q.topic))];
  const [clock, setClock] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const due = dueItems(tracks[track].bank, history, clock);
  const wrong = bank.filter(q => history[q.id] === false);
  const correct = bank.filter(q => history[q.id]).length;

  useEffect(() => {
    async function load() {
      try {
        const raw = Platform.OS === 'web' ? localStorage.getItem(storageKey) : await SecureStore.getItemAsync(storageKey);
        if (raw) {
          const saved = JSON.parse(raw);
          if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw Error();
          setHistory(retainLevels(paths, saved));
        }
      } catch { setError(true); }
      finally { setReady(true); }
    }
    load();
  }, [storageKey]);

  const deadline = game?.done ? undefined : game?.deadline;
  useEffect(() => {
    if (!deadline) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [deadline]);

  useEffect(() => {
    if (deadline && now >= deadline) setGame(g => g && { ...g, done: true });
  }, [deadline, now]);

  useEffect(() => {
    if (!game?.done) return;
    const results = Object.fromEntries(game.items.map((q, i) => [q.id, q.choices[0] === game.answers[i]]));
    if (game.placement) {
      const suggested = placement(game.items.map(q => results[q.id]));
      setHistory(h => retainLevels(paths, { ...h, ['placement-' + track]: suggested,
        ...Object.fromEntries(paths[track].slice(0, suggested).map(l => [l.key, true])) }));
      setChosen(suggested);
    } else {
      const time = Date.now();
      setClock(time);
      setHistory(h => retainLevels(paths, record(h, results, time)));
    }
  }, [game, track]);

  useEffect(() => {
    if (!ready || !Object.keys(history).length) return;
    const data = JSON.stringify(history);
    try {
      if (Platform.OS === 'web') localStorage.setItem(storageKey, data);
      else SecureStore.setItemAsync(storageKey, data).catch(() => setError(true));
    } catch { setError(true); }
  }, [history, ready, storageKey]);

  function start(title: string, pool: Question[], timed = false) {
    setChosen(index);
    let items = shuffled(pool);
    if (timed) {
      items = balancedQuiz(items, history, 12 / topics.length);
    }
    const time = Date.now();
    setNow(time);
    setGame({ title, items, answers: items.map(() => null), index: 0,
      deadline: timed ? time + items.length * 60000 : undefined });
  }

  const seconds = Math.max(0, Math.ceil(((deadline || now) - now) / 1000));
  const missed = game?.items.filter((q, i) => q.choices[0] !== game.answers[i]) || [];
  const current = game?.items[game.index];
  const selected = game?.answers[game.index];
  const last = game && game.index === game.items.length - 1;

  return <SafeAreaView style={{ flex: 1, backgroundColor: p.background }}>
    <Stack.Screen options={{ headerShown: false }} />
    <ScrollView key={teacher ? "teacher" : lab ? lab.id : syncing ? 'sync' : home ? 'home' : deck ? 'cards' : game ? game.done ? 'result' : game.index : 'menu'} contentContainerStyle={s.page}>
      <View style={s.row}>
        <Text style={[t.label, { color: p.accent }]}>LEARNWORD  /  AKADEMİ</Text>
        <Action label={teacher || lab ? "Planım" : syncing ? 'Geri' : game || deck ? 'Konular' : home ? 'Kelime oyunu' : 'Planım'} onPress={() => teacher ? setTeacher(false) : lab ? setLab(undefined) : syncing ? setSyncing(false) : deck ? setDeck(undefined) : game ? setGame(undefined)
          : !home ? setHome(true) : router.replace(isAuthenticated ? '/home' : '/login')} />
      </View>
      {error && <Text style={s.body}>Cihaz kaydına erişilemedi. İlerlemen kaybolabilir.</Text>}
      {!ready ? <Text style={s.body}>Yükleniyor…</Text> : teacher ? <Teacher enabled={features.ai} /> : lab ? <lab.Screen onScore={onScore} /> : syncing ? (
        <CloudPanel history={history} save={data => setHistory(current => retainLevels(paths, { ...current, ...data }))} />
      ) : home ? (
        <Dashboard paths={paths} history={history} now={clock} open={(i, mode) => {
          setHome(false);
          setTrack(i);
          setChosen(undefined);
          if (mode) {
            const pool = tracks[i].bank;
            const questions = mode === 'due' ? dueItems(pool,history,clock).slice(0,12)
              : pool.filter(q => q.topic === mode && history[q.id] === false);
            if (questions.length) {
              start(mode === 'due' ? 'Aralıklı tekrar' : mode, questions);
              setChosen(-1);
            }
          }
        }} activities={[
          ...labs.map(item => {
            const scores = Object.entries(history).filter(([key]) => key.startsWith('score:' + item.id + ':')).sort();
            const recent = scores.slice(-3).map(([,value]) => value + '/100').join(' → ');
            return { label: item.label, detail: item.detail + (recent ? '\nSon sonuçlar · ' + recent : ''), action: () => setLab(item) };
          }),
          { label: 'Seviye belirleme', detail: 'Çalışma alanını seç ve 18 soruyla başlangıcını bul.', action: () => { setHome(false); setChosen(undefined); } },
          { label: features.ai ? 'İngilizce öğretmeni' : 'Mesleki sözlük', detail: features.ai ? 'Yazdıkların için geri bildirim al.' : 'İki dilde ara · Workers AI kapalı', action: () => setTeacher(true) },
          ...(features.sync ? [{ label: 'Cihazları eşitle', detail: 'Özel kodunla ilerlemeni aktar.', action: () => setSyncing(true) }] : []),
        ]} />
      ) : deck ? (
        <Flashcards words={deck} test={() => {
          setDeck(undefined);
          start(deck[0].topic, deck);
        }} />
      ) : !game ? <>
        <View style={s.row}>
          {tracks.map((item, i) => <Pressable key={item.name} onPress={() => { setTrack(i); setChosen(undefined); }}
            accessibilityRole="tab" accessibilityState={{ selected: i === track }}
            style={[s.tab, i === track && { borderColor: p.accent, backgroundColor: p.accentSoft }]}>
            <Ionicons name={item.icon} size={20} color={i === track ? p.accent : p.textMuted} />
            <Text style={s.label}>{item.name}</Text>
          </Pressable>)}
        </View>
        <View style={s.row}>
          <Text style={s.heading}>Seviye yolun</Text>
          <Action label={level ? 'Serbest çalışma' : 'Seviyelere dön'} onPress={() => setChosen(level ? -1 : undefined)} />
        </View>
        <Action label="Seviyemi belirle · 18 soru" onPress={() => {
          const time = Date.now();
          setNow(time);
          const items = levels.flatMap(l => shuffled(l.questions).slice(0, 3));
          setGame({ placement: true, title: 'Seviye belirleme', items, answers: items.map(() => null),
            index: 0, deadline: time + 18 * 60000 });
        }} />
        {!!due.length && <Action primary label={'Zamanı gelen tekrarlar · ' + due.length}
          onPress={() => { start('Aralıklı tekrar', due.slice(0,12)); setChosen(-1); }} />}
        {level && <View style={s.row}>
          {levels.map((step, i) => <Pressable key={step.key} disabled={!step.unlocked}
            accessibilityRole="button" accessibilityLabel={'Seviye ' + bands[i] + ' · ' + step.name}
            accessibilityState={{ disabled: !step.unlocked, selected: index === i }}
            onPress={() => setChosen(i)}
            style={[s.step, index === i && { borderColor: p.accent, backgroundColor: p.accentSoft }]}>
            <Text style={s.label}>{bands[i]}</Text>
            <Ionicons size={18} name={step.complete ? 'checkmark-circle' : step.unlocked ? 'play-circle-outline' : 'lock-closed-outline'}
              color={step.unlocked ? p.accent : p.textMuted} />
          </Pressable>)}
        </View>}
        <View style={s.panel}>
          <Text style={[s.label, { color: p.accent }]}>{level ? bands[index] + '  ·  ' + (index+1) + ' / ' + levels.length : 'SERBEST ÇALIŞMA'}</Text>
          <Text style={s.title}>{level?.name ?? (track ? 'Yazılımcılar için İngilizce' : 'Erasmus hazırlığı')}</Text>
          <Text style={s.body}>{!level ? 'Tüm konular açık. Burada verdiğin yanıtlar da seviyelerine sayılır.'
            : level.complete ? 'Bu seviyeyi tamamladın. Tekrar yaparken kazandığın seviyeyi korursun.'
            : 'Geçiş hedefi en az %80. ' + level.target + ' farklı soruyu doğru yanıtla. ' + (level.target - correct) + ' doğru kaldı.'}</Text>
          <Text style={s.label}>{track ? 'Doğru bildiğin ifadeler' : 'Doğru yanıtlanan sorular'} · {correct} / {bank.length}</Text>
          <View style={s.bar}><View style={{ width: Math.round(correct / bank.length * 100) + '%' as `${number}%`, height: 7, backgroundColor: p.accent }} /></View>
          {level?.complete && levels[index+1] && <Action primary label={'Sonraki seviye · ' + levels[index+1].name} onPress={() => setChosen(index+1)} />}
          <Action primary={!level?.complete} label={(level ? 'Seviye testi' : 'Karma test') + '  ·  12 dk'} onPress={() => start(level?.name ?? 'Karma test', bank, true)} />
          {!!wrong.length && <Action label={'Yanlış ve boşları tekrarla  ·  ' + wrong.length} onPress={() => start('Tekrar', wrong)} />}
        </View>
        <Text style={s.heading}>{track ? 'Kelime kartları' : 'Konu çalışması'}</Text>
        {topics.map(topic => {
          const pool = bank.filter(q => q.topic === topic);
          return <Pressable accessibilityRole="button" key={topic} onPress={() => track
            ? setDeck(engineering.filter(word => word.topic === topic)) : start(topic, pool)}
            style={({ pressed }) => [s.row, s.topic, pressed && s.pressed]}>
            <Text style={[s.label, { flex: 1 }]}>{topic}</Text>
            <Text style={s.body}>{pool.filter(q => history[q.id]).length} / {pool.length}</Text>
            <Ionicons name="chevron-forward" color={p.accent} size={18} />
          </Pressable>;
        })}
        {features.sync && <Action label="Cihazları eşitle" onPress={() => setSyncing(true)} />}
        <Text style={s.body}>Konu çalışmalarında açıklamayı hemen görürsün. Tamamlanan turlarda her sorunun son sonucu bu cihazda saklanır.</Text>
      </> : game.done ? <>
        <Text style={s.title}>{game.title} · Sonuç</Text>
        <Text style={s.heading}>{game.items.length - missed.length} doğru  ·  {game.answers.filter(Boolean).length - game.items.length + missed.length} yanlış  ·  {game.answers.filter(a => !a).length} boş</Text>
        {game.placement && <View style={s.panel}>
          <Text style={s.heading}>Önerilen başlangıç · {bands[placement(game.items.map((q,i) => q.choices[0] === game.answers[i]))]}</Text>
          <Text style={s.body}>Her aşamada üç sorudan en az ikisini doğru yanıtladığında bir sonraki aşamaya geçersin. Bu sonuç çalışma önerisidir. Açtığın seviyeler korunur.</Text>
          <Action primary label="Çalışmaya başla" onPress={() => setGame(undefined)} />
        </View>}
        {!game.placement && level && <View style={s.panel}>
          <Text style={[s.label, { color: p.accent }]}>Seviye {bands[index]} · {level.name}</Text>
          <Text style={s.body}>{level.complete
            ? levels[index + 1] ? 'Seviye tamamlandı. Sonraki seviye açık.' : 'Tebrikler, bu bölümün tüm seviyelerini tamamladın!'
            : 'Hedefe ulaşmak için ' + (level.target - correct) + ' farklı soruyu daha doğru yanıtla.'}</Text>
          {level.complete && levels[index+1] && <Action primary label={'Devam et · ' + levels[index+1].name}
            onPress={() => { setChosen(index+1); setGame(undefined); }} />}
        </View>}
        {!game.placement && !!missed.length && <Action primary label="Kaçırdıklarımı çöz" onPress={() => start('Tekrar', missed)} />}
        <Action label="Yeni tur" onPress={() => setGame(undefined)} />
        {game.items.map((q, i) => <View key={q.id} style={s.panel}>
          <Text style={s.label}>{i+1} · {q.topic}</Text>
          {q.context && <Text style={s.body}>{q.context}</Text>}
          <Text style={s.heading}>{q.prompt}</Text>
          {game.answers[i] !== q.choices[0] && <Text style={[s.body, { color: p.secondary }]}>Yanıtın · {game.answers[i] || 'Boş'}</Text>}
          <Feedback q={q} />
        </View>)}
      </> : current && <>
        <View style={s.row}>
          <Text style={[s.label, { flex: 1 }]}>{current.topic} · {game.index + 1}/{game.items.length}</Text>
          {!!deadline && <Text style={[s.label, { color: p.secondary }]}>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</Text>}
        </View>
        {current.context && <Text selectable style={[s.body, s.topic]}>{current.context}</Text>}
        <Text style={s.heading}>{current.prompt}</Text>
        <Choices key={current.id} q={current} value={selected} reveal={!deadline}
          choose={choice => {
            if (deadline && Date.now() >= deadline) return;
            const answers = [...game.answers];
            answers[game.index] = choice;
            setGame({ ...game, answers });
          }} />
        {!!selected && !deadline && <Feedback q={current} />}
        {(!!selected || !!deadline) && <Action primary label={last ? 'Sonucu gör' : selected ? 'Sonraki soru' : 'Boş bırak'}
          onPress={() => setGame(last ? { ...game, done: true } : { ...game, index: game.index + 1 })} />}
        {!!deadline && game.index > 0 && <Action label="Önceki soru" onPress={() => setGame({ ...game, index: game.index - 1 })} />}
      </>}
    </ScrollView>
  </SafeAreaView>;
}

function CloudPanel({ history, save }: { history: History; save: (data: History) => void }) {
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function sync() {
    if (busy) return;
    setBusy(true);
    try {
      const merged = await syncProgress(code, history);
      save(merged);
      setMessage('İlerleme eşitlendi. Diğer cihazda aynı kodla eşitle.');
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Eşitleme hatası'); }
    finally { setBusy(false); }
  }
  return <View style={s.panel}>
    <Text style={s.title}>Cihazları eşitle</Text>
    <Text style={s.body}>Kodu şifre gibi sakla. Bu kodu bilenler ilerlemeni okuyabilir ve değiştirebilir. Kod burada saklanmaz. Eşitleme iki cihazın çalışma geçmişini birleştirir.</Text>
    <TextInput style={[s.body, s.topic]} accessibilityLabel="Eşleştirme kodu" value={code} editable={!busy}
      autoCapitalize="none" autoCorrect={false} onChangeText={setCode} placeholder="64 karakterlik kod" placeholderTextColor={p.textMuted} />
    {!code && <Action label="Yeni kod oluştur" onPress={() => setCode(createSyncCode())} />}
    <Action primary label={busy ? 'Eşitleniyor…' : 'Şimdi eşitle'} onPress={sync} />
    <Text style={s.body}>{message}</Text>
  </View>;
}

function Flashcards({ words, test }: { words: Word[]; test: () => void }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const word = words[index];
  function move(step: number) {
    setRevealed(false);
    setIndex(index + step);
  }
  return <>
    <Text style={s.label}>{word.topic} · {index + 1} / {words.length}</Text>
    <View style={s.panel}>
      <Text selectable style={s.title}>{word.term}</Text>
      <Text selectable style={s.body}>{word.context}</Text>
      {revealed ? <View style={s.topic}>
        <Text selectable style={[s.heading, { color: p.accent }]}>{word.choices[0]}</Text>
        <Text selectable style={s.body}>{word.explanation}</Text>
      </View> : <Action primary label="Anlamı ve çeviriyi göster" onPress={() => setRevealed(true)} />}
    </View>
    <View style={s.row}>
      {index > 0 && <Action label="Önceki kart" onPress={() => move(-1)} />}
      {index < words.length - 1 && <Action label="Sonraki kart" onPress={() => move(1)} />}
    </View>
    <Action primary={index === words.length - 1} label="Bu kelimelerle test çöz" onPress={test} />
  </>;
}

function Feedback({ q }: { q: Question }) {
  return <View style={{ gap: 6 }}>
    <Text style={[s.label, { color: p.accent }]}>Doğru cevap · {q.choices[0]}</Text>
    <Text style={s.body}>{q.explanation}</Text>
  </View>;
}

function Choices({ q, value, reveal, choose }: {
  q: Question; value?: string | null; reveal: boolean; choose: (v: string) => void;
}) {
  const [options] = useState(() => shuffled(q.choices));
  return <>{options.map((choice, i) => {
    const active = value === choice;
    const color = reveal && value && choice === q.choices[0] ? p.success
      : active ? reveal ? p.danger : p.accent : p.border;
    return <Pressable key={choice} accessibilityRole="radio" accessibilityState={{ checked: active }}
      onPress={() => choose(choice)} disabled={reveal && !!value}
      style={({ pressed }) => [s.topic, s.row, { borderColor: color }, pressed && s.pressed]}>
      <Text style={[s.label, { color: p.accent }]}>{'ABCD'[i]}</Text>
      <Text style={[s.body, { flex: 1 }]}>{choice}</Text>
      {active && <Ionicons name="radio-button-on" color={color} size={20} />}
    </Pressable>;
  })}</>;
}

const s = StyleSheet.create({
  step: { flex: 1, minWidth: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 13, borderRadius: 14, borderWidth: 1, borderColor: p.border },
  page: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: 20, gap: 14, paddingBottom: 60 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' },
  panel: { padding: 20, borderRadius: 22, gap: 14, backgroundColor: p.surface },
  tab: { flex: 1, minWidth: 125, padding: 14, gap: 6, borderRadius: 16, borderWidth: 1, borderColor: p.border },
  topic: { padding: 16, borderRadius: 14, backgroundColor: p.cardMuted, borderWidth: 1, borderColor: p.border },
  action: { padding: 13, alignItems: 'center', borderRadius: 14, backgroundColor: p.card },
  pressed: { opacity: 0.7 },
  title: { ...t.display, color: p.text },
  heading: { ...t.title, color: p.text },
  label: { ...t.label, color: p.text },
  body: { ...t.body, color: p.textMuted },
  bar: { height: 7, borderRadius: 5, overflow: 'hidden', backgroundColor: p.border },
});
