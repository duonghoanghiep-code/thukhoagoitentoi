import { sections, type Question } from './bank';
import { pick, shuffle } from './course';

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

export function drawPaper(questions: Question[], used: ReadonlySet<string>): Question[] {
  const taken = new Set<string>();
  return layout().flatMap((row, i) =>
    row.map((ch) =>
      pick(
        questions.filter((q) => q.ch === ch && q.s === i + 1),
        used,
        taken,
      ),
    ),
  );
}
