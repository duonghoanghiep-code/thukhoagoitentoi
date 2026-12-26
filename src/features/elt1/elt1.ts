import data from '@/content/elt1/part1.json';
import type { Chapter, Question, Section } from '@/features/bas/bank';
import { makeCourse, pick, shuffle } from '@/features/bas/course';

const { chapters, questions, retired } = data as unknown as {
  chapters: Chapter[];
  questions: Question[];
  retired: Question[];
};

/** Thứ tự, số câu và điểm của ba phần đầu theo ELT1_Final_Exam_Format; hai dạng sau chỉ để luyện. */
const sections: Section[] = [
  {
    n: 2,
    name: 'True or False',
    glyph: 'T / F',
    prompt: 'Decide whether these statements are TRUE or FALSE',
    count: 5,
    points: 10,
  },
  {
    n: 1,
    name: 'Multiple choice',
    glyph: 'ABCD',
    prompt: 'Choose the best option (A, B, C or D)',
    count: 5,
    points: 10,
  },
  {
    n: 3,
    name: 'Gap fill',
    glyph: 'a__c',
    prompt: 'Fill in each gap with NO MORE THAN THREE words',
    count: 5,
    points: 10,
  },
  { n: 5, name: 'Matching', glyph: 'A – 1', prompt: '', count: 0, points: 0 },
  { n: 6, name: 'Short answer', glyph: 'Abc.', prompt: '', count: 0, points: 0 },
];

/** 15 câu: mỗi chương 1 đến 7 hai câu, chương so sánh một câu; trong một phần không chương nào lặp lại. */
function drawPaper(used: ReadonlySet<string>): Question[] {
  const labels = [...chapters, ...chapters.slice(0, 7)].map((c) => c.n);
  const papers = sections.filter((s) => s.count > 0);
  let rows: number[][];
  do {
    const bag = shuffle(labels);
    rows = papers.map((s) => bag.splice(0, s.count));
  } while (rows.some((r) => new Set(r).size < r.length));
  const taken = new Set<string>();
  return rows.flatMap((row, i) =>
    row.map((ch) =>
      pick(
        // chỗ trống trong đoạn văn dài chỉ dành cho luyện tập
        questions.filter((q) => q.ch === ch && q.s === papers[i].n && !q.p),
        used,
        taken,
      ),
    ),
  );
}

export const elt1 = makeCourse({
  key: 'elt1',
  path: '/elt1',
  chapters,
  questions,
  retired,
  sections,
  drawPaper,
});
