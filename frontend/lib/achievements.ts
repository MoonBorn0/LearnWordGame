import type { History } from './levels';

function dateKey(date: Date) {
  return [date.getFullYear(), date.getMonth()+1, date.getDate()].join('-');
}

export function achievements(history: History, now: number) {
  const days = new Map<string, number>();
  let xp = 0, perfect = false, labs = 0;
  for (const [key, value] of Object.entries(history)) {
    const run = key.startsWith('run:');
    if (!run && !key.startsWith('score:')) continue;
    const date = dateKey(new Date(Number(key.split(':').pop())));
    const [correct, total] = String(value).split('/').map(Number);
    const points = run ? correct * 5 : Math.round(correct / 5);
    if (!run) labs++;
    if ((run && correct === total && total >= 10) || (!run && correct === 100)) perfect = true;
    xp += points;
    days.set(date, (days.get(date) || 0) + 1);
  }
  function previous(n: number) {
    const d = new Date(now);
    d.setDate(d.getDate()-n);
    return dateKey(d);
  }
  let streak = 0;
  const start = days.has(previous(0)) ? 0 : 1;
  while (days.has(previous(start+streak))) streak++;
  const week = Array.from({length:7}, (_,i)=>days.get(previous(6-i)) || 0);
  const badges = [
    [days.size > 0, 'İlk tur'], [perfect, 'Tam puan'], [labs >= 5, 'Beş etkinlik'],
    [xp >= 500, '500 XP'], [days.size >= 7, 'Yedi çalışma günü'],
    [history['band-dev-5'] && history['band-en-5'], 'İki yolu tamamladın'],
  ] as const;
  return { xp, streak, week, badges };
}
