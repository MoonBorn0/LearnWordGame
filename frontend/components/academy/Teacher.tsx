import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { engineering } from '@/lib/engineering';
import { Button, s } from './LabUI';

const prompts = [
  'Cümlemi düzelt ve nedenini açıkla',
  'Bu kelimelerle kısa bir İngilizce hikâye yaz',
  'Bir Erasmus mülakatında bana soru sor',
  'Bir kod incelemesi canlandır ve cevabımı değerlendir',
  'Bu konu için üç alıştırma hazırla',
];

export default function Teacher({ enabled }: { enabled: boolean }) {
  const [draft, setDraft] = useState('');
  const [prompt, setPrompt] = useState(prompts[0]);
  const [messages, setMessages] = useState<{question:string; answer:string}[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const search = draft.trim().toLowerCase();
  const matches = engineering.filter(w => w.term.includes(search) || w.choices[0].toLowerCase().includes(search)).slice(0,6);
  async function ask() {
    if (!search || busy) return;
    setBusy(true);
    setError('');
    const question = prompt + '\n' + draft.trim();
    const previous = messages.slice(-1).map(m => m.question + '\n' + m.answer).join('').slice(-800);
    try {
      const response = await fetch('/api/teacher', { method:'POST', redirect:'error', signal: AbortSignal.timeout(45000),
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({message: (previous ? 'Önceki konuşma\n' + previous + '\n' : '') + question}) });
      const result = await response.json();
      if (!response.ok || !result.answer) throw new Error(result.error || 'Yanıt alınamadı.');
      setMessages(old => [...old,{question,answer:result.answer}]);
      setDraft('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Bağlantı kurulamadı.'); }
    finally { setBusy(false); }
  }
  return <View style={s.stack}>
    <Text style={s.title}>{enabled ? 'İngilizce öğretmeni' : 'Mesleki sözlük'}</Text>
    {enabled ? <>
      <Text style={s.muted}>Gönderdiğin metin ve önceki konuşmanın son bölümü Cloudflare Workers AI ile işlenir. Gizli bilgi paylaşma. Yanıtlar hata içerebilir.</Text>
      {prompts.map(item => <Button key={item} title={item} active={item===prompt} disabled={busy} action={()=>setPrompt(item)} />)}
    </> : <Text style={s.muted}>Bu kurulumda Workers AI etkin değil. İngilizce veya Türkçe bir ifade arayarak örneklerini inceleyebilirsin.</Text>}
    <TextInput accessibilityLabel={enabled ? 'Öğretmene yaz' : 'Sözlükte ara'} editable={!busy} style={s.input} multiline value={draft} maxLength={1000} onChangeText={setDraft}/>
    {enabled ? <>
      <Button title={busy ? 'Yanıt bekleniyor…' : 'Gönder'} primary disabled={busy || !search} action={ask}/>
      {!!error && <Text style={s.alert}>{error}</Text>}
      {messages.length > 0 && <Button disabled={busy} title="Konuşmayı temizle" action={()=>setMessages([])} />}
      {messages.slice().reverse().map((m,i)=><View key={i} style={s.panel}>
        <Text style={s.muted}>{m.question}</Text><Text selectable style={s.text}>{m.answer}</Text>
      </View>)}
    </> : matches.length ? matches.map(word=><View key={word.id} style={s.panel}>
      <Text style={s.heading}>{word.term} · {word.choices[0]}</Text>
      <Text style={s.text}>{word.context}</Text><Text style={s.muted}>{word.explanation}</Text>
    </View>) : <Text style={s.muted}>Bu ifadeyi bulamadım. Daha kısa bir kelime dene.</Text>}
  </View>;
}
