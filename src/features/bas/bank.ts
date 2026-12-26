import data from '@/content/bas/part1.json';
import type { Table } from './weapon';

/** 1 trắc nghiệm, 2 đúng sai, 3 điền từ, 4 trả lời 1-2 câu, 5 nối và phân loại, 6 trả lời bằng cụm từ. */
export type SectionNo = 1 | 2 | 3 | 4 | 5 | 6;

type Base = { id: string; ch: number; q: string; x?: string; ref?: string } & {
  /** Câu lệnh hoặc tên bài, hiện nhỏ phía trên câu hỏi. */
  i?: string;
  /** Các ý cần xem cùng câu hỏi. */
  c?: string[];
  /** Bảng số liệu của câu hỏi. */
  t?: Table;
  /** Câu có chấm tròn hổ phách. */
  gv?: 1;
  /** Chỗ trống nằm trong một đoạn văn dài. */
  p?: 1;
};
export type Choice = Base & { s: 1 | 5; o: string[]; a: number };
export type TrueFalse = Base & { s: 2; a: boolean };
export type Gap = Base & { s: 3 | 6; a: string[]; alt?: string[] };
export type Short = Base & { s: 4; a: string };
export type Question = Choice | TrueFalse | Gap | Short;

export type Chapter = { n: number; title: string };
/** `count` là số câu trong đề thi thử; 0 là dạng chỉ có ở phần luyện tập. */
export type Section = {
  n: SectionNo;
  name: string;
  glyph: string;
  prompt: string;
  count: number;
  points: number;
};

const bank = data as unknown as {
  chapters: Chapter[];
  questions: Question[];
};

export const chapters = bank.chapters;
export const questions = bank.questions;

/** `count` và `points` lấy theo sample test trong Official Study Guide. */
export const sections: Section[] = [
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
