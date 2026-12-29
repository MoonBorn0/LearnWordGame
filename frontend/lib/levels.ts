import type { Question } from './practice';

export type History = Record<string, boolean | number | string>;

export const bands = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function placement(answers: boolean[]) {
  // Three questions per band. Start at the first band needing practice.
  const firstGap = bands.findIndex((_, i) => answers.slice(i*3, i*3+3).filter(Boolean).length < 2);
  return firstGap < 0 ? bands.length - 1 : firstGap;
}

const erasmus = [
  ['Kampüste ilk gün', 'gx0 gx1 gx2 vx0 vx1 vx2 lx0 lx1 l5 campus0 campus1 campus2'],
  ['Dersler ve başvurular', 'g3 g5 g6 v1 v4 v5 l1 l3 lx2 r0 r1 r2'],
  ['Akademik metinler', 'g1 g2 g7 v0 v3 v6 l0 l2 l4 s0 s1 s2'],
  ['Eleştirel okuma', 'g0 g4 gx3 v2 v7 vx3 lx3 lx4 lx5 policy0 policy1 policy2'],
  ['Araştırma ve kanıt', 'advG0 advG1 advG2 advV0 advV1 advV2 advL0 advL1 advL2 advR0 advR1 advR2'],
  ['Nüans ve çıkarım', 'advG3 advG4 advG5 advV3 advV4 advV5 advL3 advL4 advL5 crit0 crit1 crit2'],
];

const professional = [
  ['Kod ve arayüz', 'Programlama ve kod okuma', 'Arayüz ve kullanıcı deneyimi', 'Dosyalar ve klasörler', 'Yazılım kurulumu ve kullanımı'],
  ['Günlük iş akışı', 'Toplantı ve yazışmalar', 'Dokümantasyon ve sürümler', 'Hesap ve kullanıcı desteği', 'Web ve veri işleme'],
  ['Ekip içinde geliştirme', 'Ekip ve proje yönetimi', 'Git ve kod inceleme', 'Çevik ekip çalışması', 'Güvenlik ve veri koruma'],
  ['Veri ve ağ', 'Veritabanı ve SQL', 'Ağ ve veri aktarımı', 'İzleme ve olay yönetimi', 'Sistem ve donanım'],
  ['Üretim sorunları', 'Hata ayıklama ve test', 'API ve canlı ortam', 'Dağıtık sistemler'],
  ['Mimari ve operasyon', 'Bulut ve DevOps', 'Mimari ve tasarım', 'Teknik karar ve müzakere'],
];

export function curriculum(english: Question[], engineering: Question[]) {
  return [
    erasmus.map(([name, ids], i) => ({
      name, key: 'band-en-' + i, questions: english.filter(q => ids.split(' ').includes(q.id)),
    })),
    professional.map(([name, ...topics], i) => ({
      name, key: 'band-dev-' + i, questions: engineering.filter(q => topics.includes(q.topic)),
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
  for (const [track, levels] of paths.entries()) {
    // Preserve legacy unlocks without discarding item history.
    const legacy = track ? 'software-' : 'erasmus-';
    for (let i = 0; i < 4; i++) {
      if (history[legacy + i]) next[levels[i].key] = true;
    }
    for (const level of progress(levels, next)) {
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
  return pool.filter(q => selected.has(q)).sort((a, b) => rank(a) - rank(b)).slice(0, 12);
}
