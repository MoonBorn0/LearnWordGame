import type { History } from './levels';
import type { Question } from './practice';

export const intervals = [1, 3, 7, 14, 30];
export const day = 86400000;
export function record(history: History, answers: Record<string, boolean>, time: number) {
  const next = { ...history };
  let correct = 0;
  for (const [id, ok] of Object.entries(answers)) {
    if (ok) correct++;
    const due = Number(history['due:' + id] || 0);
    const old = Number(history['step:' + id] || 0);
    const step = !ok ? 0 : Math.min(intervals.length, old + Number(due <= time || !old));
    next[id] = ok;
    next['step:' + id] = step;
    next['due:' + id] = !ok ? time + 600000 : due > time && old ? due : time + intervals[step-1]*day;
  }
  next['run:' + time] = correct + '/' + Object.keys(answers).length;
  return next;
}

export function dueItems(pool: Question[], history: History, time: number) {
  const due = (id: string) => Number(history['due:' + id] || 0);
  return pool.filter(q => typeof history[q.id] === 'boolean' && due(q.id) <= time)
    .sort((a,b) => due(a.id) - due(b.id));
}
