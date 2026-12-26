import { createContext, useContext } from 'react';
import type { Chapter, Question, Section } from './bank';
import { score } from './grade';
import { read, write } from './store';
import { makeStreak } from './streak';
import type { Quote } from './weapon';

/* Khung luyện tập và thi thử dùng chung cho các môn. Mỗi môn chỉ khai báo ngân hàng đề và cách bốc đề. */

export type Work = {
  ids: string[];
  answers: Record<string, string>;
  /** Điểm tự chỉnh cho câu điền từ và trả lời ngắn. */
  marks: Record<string, number>;
};
export type Practice = Work & { shown: Record<string, true>; i: number; done?: boolean };
export type Mock = Work & { id: string; at: number; elapsed: number; submitted?: boolean };

export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Bốc một câu chưa có trong đề, ưu tiên câu chưa từng ra ở các đề trước. */
export function pick(from: Question[], used: ReadonlySet<string>, taken: Set<string>): Question {
  const all = from.filter((q) => !taken.has(q.id));
  const fresh = all.filter((q) => !used.has(q.id));
  const pool = fresh.length ? fresh : all;
  const q = pool[Math.floor(Math.random() * pool.length)];
  taken.add(q.id);
  return q;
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

export type Course = ReturnType<typeof makeCourse>;

export function makeCourse(def: {
  /** Tiền tố của dữ liệu lưu trên máy. */
  key: string;
  path: string;
  chapters: Chapter[];
  questions: Question[];
  /** Câu đã bỏ, chỉ giữ để xem lại các bài thi cũ. */
  retired?: Question[];
  sections: Section[];
  drawPaper: (used: ReadonlySet<string>) => Question[];
  /** Đoạn trích tài liệu cho phần giải thích, nếu có. */
  quotesOf?: (id: string) => Quote[];
}) {
  const { key, questions, sections, drawPaper } = def;
  const byId = new Map([...questions, ...(def.retired ?? [])].map((q) => [q.id, q]));
  const live = new Set(questions.map((q) => q.id));
  const papers = sections.filter((s) => s.count > 0);
  const K = { progress: `${key}:progress`, practice: `${key}:practice`, mocks: `${key}:mocks` };
  const intact = (w: Work) => w.ids.length > 0 && w.ids.every((id) => byId.has(id));

  const scoreOf = (w: Work, id: string) => score(byId.get(id)!, w.answers[id], w.marks[id]);
  const pointsOf = (q: Question) => {
    const s = papers.find((x) => x.n === q.s)!;
    return s.points / s.count;
  };

  /** Kết quả lần gần nhất của từng câu, 0..1. */
  const getProgress = () => read<Record<string, number>>(K.progress, {});
  const getMocks = () =>
    read<Mock[]>(K.mocks, []).filter(
      (m) => intact(m) && (m.submitted || m.ids.every((id) => live.has(id))),
    );

  return {
    ...def,
    byId,
    /** Các phần có trong đề thi thử. */
    papers,
    total: papers.reduce((t, s) => t + s.points, 0),
    scoreOf,
    mockPoints: (m: Mock) =>
      m.ids.reduce((t, id) => t + scoreOf(m, id) * pointsOf(byId.get(id)!), 0),
    streak: makeStreak(`${key}:streak`),

    getProgress,
    saveProgress: (patch: Record<string, number>) =>
      write(K.progress, { ...getProgress(), ...patch }),
    getPractice: () => {
      const p = read<Practice | null>(K.practice, null);
      if (!p || !intact(p)) return null;
      // lượt đang làm dở: bỏ những câu chưa làm mà nay không còn trong ngân hàng
      const ids = p.ids.filter((id) => live.has(id) || p.shown[id]);
      if (ids.length === p.ids.length) return p;
      if (!ids.length) return null;
      const next = ids.indexOf(p.ids[p.i]);
      const i =
        next >= 0
          ? next
          : Math.max(
              0,
              ids.findIndex((id) => !p.shown[id]),
            );
      return { ...p, ids, i };
    },
    savePractice: (p: Practice) => write(K.practice, p),
    getMocks,
    saveMock: (m: Mock) =>
      write(K.mocks, [...getMocks().filter((x) => x.id !== m.id), m].slice(-300)),

    /** Câu chưa làm trước, rồi câu sai, cuối cùng là câu đã đúng. */
    newPractice(pool: Question[], count: number): Practice {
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
    },
    newMock(): Mock {
      const used = new Set(getMocks().flatMap((m) => m.ids));
      let best = drawPaper(used);
      for (let n = 0; n < 80 && leaks(best) > 0; n++) {
        const next = drawPaper(used);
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
    },
  };
}

export const CourseContext = createContext<Course | null>(null);
export const useCourse = () => useContext(CourseContext)!;
