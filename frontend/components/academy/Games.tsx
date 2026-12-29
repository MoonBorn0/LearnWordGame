import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { engineering, type Word } from '@/lib/engineering';
import { Button, s, type LabProps } from './LabUI';

const modes = {
  pairs: ['Eşleştirme', 'Önce soldan bir terim, sonra sağdan anlamını seç. İlk denemede bulduğun her çift puan kazandırır.'],
  order: ['Cümle kurma', 'Çeviriyi okuyup parçaları sırayla seç. Bir parçayı geri almak için ona tekrar dokun.'],
  gap: ['Boşluk doldurma', 'Cümleyi tamamlayan İngilizce ifadeyi seç.'],
  speed: ['Hızlı tur', '60 saniyede 12 terimin Türkçe karşılığını bul. Boş bıraktıkların puan kazandırmaz.'],
};
type Mode = keyof typeof modes;
type Round = { mode: Mode; words: Word[]; deadline?: number };

function mix<T>(items: T[]) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function Pairs({ words, finish }: { words: Word[]; finish: (points: number) => void }) {
  const [right] = useState(() => mix(words));
  const [picked, pick] = useState<Word>();
  const [matched, setMatched] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');

  function check(word: Word) {
    if (!picked) return;
    if (picked.id !== word.id) {
      setMistakes([...mistakes, picked.id]);
      setFeedback('Bu anlam farklı bir terime ait. Tekrar dene.');
      return;
    }
    const next = [...matched, word.id];
    setMatched(next);
    pick(undefined);
    setFeedback(word.term + ' · ' + word.choices[0]);
    if (next.length === words.length) finish(words.length - new Set(mistakes).size);
  }

  return <>
    <Text style={s.label} accessibilityLiveRegion="polite">{matched.length} / {words.length} çift · {feedback || 'Bir terim seç.'}</Text>
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <View style={[s.stack, { flex: 1 }]}>
        {words.map(word => <Button key={word.id} title={word.term} active={picked === word}
          disabled={matched.includes(word.id)} action={() => { pick(word); setFeedback('Anlamını seç.'); }} />)}
      </View>
      <View style={[s.stack, { flex: 1 }]}>
        {right.map(word => <Button key={word.id} title={word.choices[0]}
          disabled={!picked || matched.includes(word.id)} action={() => check(word)} />)}
      </View>
    </View>
  </>;
}

function Challenge({ word, mode, check, locked }: {
  word: Word; mode: Mode; check: (correct: boolean) => void; locked: boolean;
}) {
  const [tiles] = useState(() => {
    if (mode === 'speed') return mix(word.choices);
    if (mode === 'gap') {
      const alternatives = engineering.filter(w => w.topic === word.topic && w.id !== word.id);
      return mix([word.term, ...mix(alternatives).slice(0, 3).map(w => w.term)]);
    }
    const parts = mix(word.context.split(' '));
    if (parts.join(' ') === word.context) parts.reverse();
    return parts;
  });
  const [order, setOrder] = useState<number[]>([]);
  const sentence = order.map(i => tiles[i]).join(' ');
  if (mode === 'order') return <>
    <Text style={s.heading}>{word.explanation}</Text>
    <Text style={s.text}>{sentence || '…'}</Text>
    <View style={[s.row, { justifyContent: 'flex-start' }]}>
      {tiles.map((tile, i) => <Button key={i} active={order.includes(i)} disabled={locked}
        title={tile} action={() => setOrder(order.includes(i) ? order.filter(n => n !== i) : [...order, i])} />)}
    </View>
    {!locked && <Button primary title="Kontrol et" disabled={order.length !== tiles.length}
      action={() => check(sentence === word.context)} />}
  </>;
  return <>
    <Text style={s.heading}>{mode === 'speed' ? word.term : word.context.replace(new RegExp(word.term, 'i'), '_____')}</Text>
    {mode === 'gap' && <Text style={s.muted}>{word.explanation}</Text>}
    {tiles.map(tile => <Button key={tile} title={tile} disabled={locked}
      action={() => check(tile === (mode === 'speed' ? word.choices[0] : word.term))} />)}
  </>;
}

export default function Games({ onScore }: LabProps) {
  const [round, setRound] = useState<Round>();
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [feedback, setFeedback] = useState<boolean>();
  const [points, setPoints] = useState<number>();
  const [seconds, setSeconds] = useState(60);
  const scored = useRef(false);
  const hits = answers.filter(Boolean).length;
  const total = round?.words.length ?? 0;
  const deadline = round?.deadline;

  function start(mode: Mode) {
    scored.current = false;
    setAnswers([]);
    setFeedback(undefined);
    setPoints(undefined);
    setSeconds(60);
    const pool = mode === 'order' ? engineering.filter(w => w.context.split(' ').length <= 9) : engineering;
    setRound({ mode, words: mix(pool).slice(0, mode === 'speed' ? 12 : mode === 'pairs' ? 4 : 5),
      deadline: mode === 'speed' ? Date.now() + 60000 : undefined });
  }

  useEffect(() => {
    if (!deadline || points !== undefined) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) setPoints(hits);
    }, 200);
    return () => clearInterval(timer);
  }, [deadline, hits, points]);

  useEffect(() => {
    if (points === undefined || scored.current) return;
    scored.current = true;
    onScore(Math.round(100 * points / total));
  }, [points, total, onScore]);

  if (!round) return <View style={s.stack}>
    <Text style={s.title}>Kelime oyunları</Text>
    {(Object.keys(modes) as Mode[]).map(mode => <View key={mode} style={s.panel}>
      <Text style={s.heading}>{modes[mode][0]}</Text>
      <Text style={s.muted}>{modes[mode][1]}</Text>
      <Button title={modes[mode][0] + ' · Başla'} action={() => start(mode)} />
    </View>)}
  </View>;
  const { mode, words } = round;
  const current = words[answers.length];
  function advance(correct: boolean) {
    const next = [...answers, correct];
    setFeedback(undefined);
    setAnswers(next);
    if (next.length === total) setPoints(next.filter(Boolean).length);
  }
  return <View style={s.panel}>
    <Text style={s.title}>{modes[mode][0]}</Text>
    {points !== undefined ? <>
      <Text style={s.label}>{points} / {total} doğru · %{Math.round(100 * points / total)}</Text>
      {mode === 'speed' && seconds === 0 && <Text style={s.muted}>Süre doldu. {total - answers.length} boş.</Text>}
      <Button primary title="Yeniden oyna" action={() => start(mode)} />
    </> : mode === 'pairs' ? <Pairs words={words} finish={setPoints} /> : <>
      <Text style={s.label}>{answers.length + 1} / {total} · {hits} doğru{deadline ? ' · ' + seconds + ' sn' : ''}</Text>
      {deadline && answers.length > 0 && <Text style={s.muted}>
        {answers[answers.length - 1] ? 'Doğru' : 'Yanlış'} · {words[answers.length - 1].term} — {words[answers.length - 1].choices[0]}
      </Text>}
      <Challenge key={current.id} word={current} mode={mode} locked={feedback !== undefined}
        check={correct => {
          if (deadline && Date.now() >= deadline) { setSeconds(0); setPoints(hits); }
          else if (deadline) advance(correct);
          else setFeedback(correct);
        }} />
      {feedback !== undefined && <>
        <Text style={feedback ? s.label : s.alert}>{feedback ? 'Doğru' : 'Doğru cevap'} · {current.context}</Text>
        <Button primary title={answers.length + 1 === total ? 'Sonucu gör' : 'Sıradaki'} action={() => advance(feedback)} />
      </>}
    </>}
    <Button title="Oyun seçimine dön" action={() => { setPoints(undefined); setRound(undefined); }} />
    {points !== undefined && words.map((w, i) => <View key={w.id}>
      <Text style={mode === 'pairs' || answers[i] ? s.label : s.alert}>{w.term} · {w.choices[0]}</Text>
      <Text style={s.text}>{w.context}</Text>
      <Text style={s.muted}>{w.explanation}</Text>
    </View>)}
  </View>;
}
