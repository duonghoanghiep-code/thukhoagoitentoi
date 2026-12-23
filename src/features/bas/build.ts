import { questions, sections, shuffle, type Question } from './bank';
import { getMocks, getProgress, type Mock, type Practice } from './store';

/** Câu chưa làm trước, rồi câu sai, cuối cùng là câu đã đúng. */
export function newPractice(pool: Question[], count: number): Practice {
  const progress = getProgress();
  const rank = (q: Question) => {
    const p = progress[q.id];
    return p === undefined ? 0 : p < 1 ? 1 : 2;
  };
  const ids = shuffle(pool)
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, count)
    .map((q) => q.id);
  return { ids: shuffle(ids), answers: {}, marks: {}, shown: {}, i: 0 };
}

/**
 * Số câu mỗi chương trong một đề, đếm từ sample test: chương 2 có 3 câu, chương 4 có 6, chương 5 có 2,
 * chương 6 có 4. Hai câu còn lại của sample test thuộc chương 1 và 3 (không thi), chia cho chương 5 và 6.
 */
const MIX: [chapter: number, count: number][] = [
  [2, 3],
  [4, 6],
  [5, 3],
  [6, 5],
];
const MIN_CHAPTERS = [4, 3, 3, 2];

function layout(): number[][] {
  const labels = MIX.flatMap(([ch, n]) => Array<number>(n).fill(ch));
  for (;;) {
    const bag = shuffle(labels);
    const rows = sections.map((s) => bag.splice(0, s.count));
    if (rows.every((r, i) => new Set(r).size >= MIN_CHAPTERS[i])) return rows;
  }
}

const flat = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `;

/** Số câu điền từ có đáp án bị lộ ở câu khác trong cùng đề. */
function leaks(paper: Question[]): number {
  return paper.filter(
    (g) =>
      g.s === 3 &&
      paper.some((q) => {
        if (q === g) return false;
        const text = flat(q.s === 1 ? [q.q, ...q.o].join(' ') : q.q);
        return g.a.some((a) => a.length > 3 && text.includes(flat(a)));
      }),
  ).length;
}

export function newMock(): Mock {
  const used = new Set(getMocks().flatMap((m) => m.ids));
  const draw = () => {
    const taken = new Set<string>();
    return layout().flatMap((row, i) =>
      row.map((ch) => {
        const all = questions.filter((q) => q.ch === ch && q.s === i + 1 && !taken.has(q.id));
        const fresh = all.filter((q) => !used.has(q.id));
        const from = fresh.length ? fresh : all;
        const q = from[Math.floor(Math.random() * from.length)];
        taken.add(q.id);
        return q;
      }),
    );
  };
  let best = draw();
  for (let n = 0; n < 80 && leaks(best) > 0; n++) {
    const next = draw();
    if (leaks(next) < leaks(best)) best = next;
  }
  const at = Date.now();
  return {
    id: at.toString(36),
    at,
    elapsed: 0,
    ids: best.map((q) => q.id),
    answers: {},
    marks: {},
  };
}
