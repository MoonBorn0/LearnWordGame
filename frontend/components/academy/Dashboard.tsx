import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { palette as p, typography as t } from '@/constants/theme';
import { bands, progress, type History, type curriculum } from '@/lib/levels';
import { achievements } from '@/lib/achievements';
import { dueItems } from '@/lib/review';

type Props = {
  paths: ReturnType<typeof curriculum>;
  history: History;
  now: number;
  open: (track: number, mode?: string) => void;
  activities: { label: string; detail: string; action: () => void }[];
};

export default function Dashboard({ paths, history, now, open, activities }: Props) {
  const { xp, week, streak, badges } = achievements(history, now);
  const runs = Object.entries(history).filter(([key]) => key.startsWith('run:'));
  const today = new Date(now).toDateString();
  const count = runs.filter(([key]) => new Date(+key.slice(4)).toDateString() === today)
    .reduce((sum, [,value]) => sum + Number(String(value).split('/')[1]), 0);
  return <>
    <View style={s.row}>
      <Text style={s.title}>Bugünkü planın</Text>
      <Text style={s.label}>{xp} XP  ·  {streak} günlük seri</Text>
    </View>
    <View style={s.card}>
      <Text style={s.label}>{count >= 12 ? 'Günlük hedef tamamlandı' : 'Günlük hedef'} · {count} / 12 soru</Text>
      <View style={s.bar}><View style={{ height: 6, backgroundColor: p.accent, width: Math.min(100, count/12*100) + '%' as `${number}%` }} /></View>
      <Text style={s.body}>{count < 12 ? 'Önce zamanı gelen tekrarları çöz. Kalan ' + (12-count) + ' soru için seviye testine geç.' : 'İstersen kısa bir dinleme veya yazma çalışmasıyla devam et.'}</Text>
    </View>
    {paths.map((path, i) => {
      const levels = progress(path,history);
      const index = levels.findIndex(l => !l.complete);
      const current = levels[index] ?? levels[levels.length-1];
      const pool = levels.flatMap(l => l.questions);
      const due = dueItems(pool,history,now).length;
      const weak = [...new Set(pool.map(q=>q.topic))].map(topic => {
        const tried = pool.filter(q=>q.topic===topic && typeof history[q.id] === 'boolean');
        return {topic, wrong: tried.filter(q=>!history[q.id]).length, total:tried.length};
      }).filter(row=>row.wrong).sort((a,b)=>b.wrong/b.total-a.wrong/a.total)[0];
      return <View key={current.key} style={s.card}>
        <Text style={s.label}>{i ? 'MESLEKİ İNGİLİZCE' : 'ERASMUS'}  /  {index < 0 ? 'TAMAMLANDI' : bands[index]}</Text>
        <Text style={s.title}>{current.name}</Text>
        <Text style={s.body}>{pool.filter(q=>history[q.id]).length} / {pool.length} doğru · {due} tekrar</Text>
        <Pressable accessibilityRole="button" style={s.primary} onPress={()=>open(i,due?'due':undefined)}>
          <Text style={[t.button,{color:p.background}]}>{due ? 'Tekrar et · ' + Math.min(due,12) + ' soru' : 'Çalışmaya devam et →'}</Text>
        </Pressable>
        {weak && <Pressable accessibilityRole="button" onPress={()=>open(i,weak.topic)}>
          <Text style={[s.body,{color:p.secondary}]}>Pekiştir · {weak.topic} ({weak.wrong}/{weak.total} yanlış veya boş)</Text>
        </Pressable>}
      </View>;
    })}
    <Text style={s.title}>Çalışma alanları</Text>
    {activities.map(item=><Pressable key={item.label} accessibilityRole="button" style={s.card} onPress={item.action}>
      <Text style={s.label}>{item.label}  →</Text>
      <Text style={s.body}>{item.detail}</Text>
    </Pressable>)}
    <View style={s.card}>
      <Text style={s.title}>Son 7 gün</Text>
      <View style={s.row}>
        {week.map((sessions,i) => {
          const date = new Date(now);
          date.setDate(date.getDate() + i - 6);
          return <View key={i} style={{ flex:1, gap:4, alignItems:'center' }}>
            <Text style={s.label}>{sessions}</Text>
            <View style={{height: 42, justifyContent:'flex-end',width:'75%'}}>
              <View style={{ borderRadius:5, height:Math.max(3,42*sessions/Math.max(...week,1)), backgroundColor:sessions?p.accent:p.border }} />
            </View>
            <Text style={s.body}>{['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'][date.getDay()]}</Text>
          </View>;
        })}
      </View>
      <Text style={s.body}>Günlük tamamlanan tur sayısı · Her doğruya 5 XP, puanlı etkinlik başına en fazla 20 XP.</Text>
      <Text style={s.title}>Rozetler</Text>
      {badges.map(([earned,title]) => <Text key={title} style={earned ? s.label : s.body}>{earned ? '✓' : '○'}  {title}</Text>)}
    </View>
  </>;
}

const s=StyleSheet.create({
  row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:6},
  card:{backgroundColor:p.surface, padding:18, gap:10, borderRadius:20},
  label:{...t.label,color:p.accent}, body:{...t.body,color:p.textMuted},title:{...t.title,color:p.text},
  primary:{backgroundColor:p.accent,padding:13,borderRadius:12,alignItems:'center'},
  bar:{height:6,backgroundColor:p.border,borderRadius:4,overflow:'hidden'},
});
