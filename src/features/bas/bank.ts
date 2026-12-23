import data from '@/content/bas/part1.json';

export type SectionNo = 1 | 2 | 3 | 4;

type Base = { id: string; ch: number; q: string; x?: string; ref?: string };
export type Choice = Base & { s: 1; o: string[]; a: number };
export type TrueFalse = Base & { s: 2; a: boolean };
export type Gap = Base & { s: 3; a: string[]; alt?: string[] };
export type Short = Base & { s: 4; a: string };
export type Question = Choice | TrueFalse | Gap | Short;

const bank = data as unknown as {
  chapters: { n: number; title: string }[];
  questions: Question[];
};

export const chapters = bank.chapters;
export const questions = bank.questions;
export const byId = new Map(questions.map((q) => [q.id, q]));

/** `count` và `points` lấy theo sample test trong Official Study Guide. */
export const sections: {
  n: SectionNo;
  name: string;
  glyph: string;
  prompt: string;
  count: number;
  points: number;
}[] = [
  {
    n: 1,
    name: 'Multiple choice',
    glyph: 'ABCD',
    prompt: 'Choose the best answer (A, B, C or D) to each of the following questions',
    count: 5,
    points: 1.5,
  },
  {
    n: 2,
    name: 'True or False',
    glyph: 'T / F',
    prompt: 'Decide whether these statements are TRUE or FALSE',
    count: 5,
    points: 1,
  },
  {
    n: 3,
    name: 'Gap fill',
    glyph: 'a__c',
    prompt: 'Fill in each blank with NO MORE THAN THREE words',
    count: 5,
    points: 1.5,
  },
  {
    n: 4,
    name: 'Short answer',
    glyph: 'Abc.',
    prompt: 'Briefly answer the following questions in ONE or TWO sentences',
    count: 2,
    points: 1,
  },
];

export const TOTAL_POINTS = 5;
export const pointsOf = (q: Question) => sections[q.s - 1].points / sections[q.s - 1].count;
export const cellKey = (ch: number, s: number) => `${ch}-${s}`;

export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
