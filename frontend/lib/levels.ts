import type { Question } from './practice';

export type History = Record<string, boolean>;

const erasmus = [
  ['Kampüste ilk gün', 'gx0 gx1 gx2 vx0 vx1 vx2 lx0 lx1 l5 campus0 campus1 campus2'],
  ['Dersler ve başvurular', 'g3 g5 g6 v1 v4 v5 l1 l3 lx2 r0 r1 r2'],
  ['Akademik metinler', 'g1 g2 g7 v0 v3 v6 l0 l2 l4 s0 s1 s2'],
  ['Eleştirel okuma', 'g0 g4 gx3 v2 v7 vx3 lx3 lx4 lx5 policy0 policy1 policy2'],
];

const professional = [
  ['Kod okuma ve iletişim', 'Programlama ve kod okuma', 'Arayüz ve kullanıcı deneyimi', 'Toplantı ve yazışmalar'],
  ['Ekip içinde geliştirme', 'Ekip ve proje yönetimi', 'Git ve kod inceleme', 'Dokümantasyon ve sürümler'],
  ['Veri akışı ve hata analizi', 'Veritabanı ve SQL', 'Ağ ve veri aktarımı', 'Hata ayıklama ve test'],
  ['Mimari ve operasyon', 'API ve canlı ortam', 'Bulut ve DevOps', 'Mimari ve tasarım'],
];

export function curriculum(english: Question[], engineering: Question[]) {
  return [
    erasmus.map(([name, ids], i) => ({
      name, key: 'erasmus-' + i, questions: english.filter(q => ids.split(' ').includes(q.id)),
    })),
    professional.map(([name, ...topics], i) => ({
      name, key: 'software-' + i, questions: engineering.filter(q => topics.includes(q.topic)),
    })),
  ];
}

type Level = ReturnType<typeof curriculum>[number][number];

export function progress(levels: Level[], history: History) {
  let unlocked = true;
  return levels.map(level => {
    const correct = level.questions.filter(q => history[q.id]).length;
    const target = Math.ceil(level.questions.length * 0.8);
    const complete = unlocked && (history[level.key] === true || correct >= target);
    const state = { ...level, correct, target, complete, unlocked };
    unlocked = complete;
    return state;
  });
}

// Remember earned levels even if a later review changes an answer.
export function retainLevels(paths: Level[][], history: History): History {
  const next = { ...history };
  for (const levels of paths) {
    for (const level of progress(levels, history)) {
      if (level.complete) next[level.key] = true;
    }
  }
  return next;
}

// Input is shuffled so ties have a random order.
export function balancedQuiz(pool: Question[], history: History, perTopic: number) {
  const rank = (q: Question) => history[q.id] === undefined ? 0 : history[q.id] ? 2 : 1;
  const counts = new Map<string, number>();
  const selected = new Set([...pool].sort((a, b) => rank(a) - rank(b)).filter(q => {
    const count = counts.get(q.topic) ?? 0;
    counts.set(q.topic, count + 1);
    return count < perTopic;
  }));
  return pool.filter(q => selected.has(q));
}
