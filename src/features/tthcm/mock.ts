import { exams, type Exam } from '@/content/tthcm/exams';
import { read, write } from '@/features/bas/store';
import { compare } from './compare';
import { sample } from './lessons';

export const MINUTES = 90;

/** Một lần thi thử. `elapsed` (giây) chỉ tăng khi đang mở bài, thoát ra là tạm dừng. */
export type Mock = {
  id: string;
  exam: string;
  at: number;
  elapsed: number;
  answers: string[];
  done?: boolean;
  /** Điểm tự chấm theo câu. */
  marks?: (number | undefined)[];
  /** Tổng điểm ước tính, có sau khi nộp. */
  score?: number;
};

const KEY = 'tthcm:thi:cac-luot';
const quarter = (x: number) => Math.round(x * 4) / 4;

export const examOf = (m: Mock) => exams.find((e) => e.id === m.exam);
export const written = (m: Mock) => m.answers.some((a) => a?.trim());

/** Điểm từng câu: điểm câu × tỉ lệ giống bài mẫu. Câu chưa có bài mẫu thì tự chấm. */
export const points = (exam: Exam, m: Mock) =>
  exam.questions.map((q, i) => {
    if (!m.answers[i]?.trim()) return 0;
    const model = q.code ? sample(q.code) : null;
    return model ? quarter(q.points * compare(model, m.answers[i]).ratio) : m.marks?.[i];
  });

export const scored = (m: Mock): Mock => ({
  ...m,
  score: points(examOf(m)!, m).reduce<number>((t, p) => t + (p ?? 0), 0),
});

/** Lượt thi của bản trước (chỉ lưu một lượt) được chuyển vào danh sách. */
function adopt() {
  const old = read<(Pick<Mock, 'answers' | 'done' | 'marks'> & { start: number }) | null>(
    'tthcm:thi',
    null,
  );
  if (!old) return;
  write('tthcm:thi', null);
  const m: Mock = {
    id: old.start.toString(36),
    exam: read('tthcm:thi:de', ''),
    at: old.start,
    elapsed: Math.min(MINUTES * 60, Math.round((Date.now() - old.start) / 1000)),
    answers: old.answers,
    done: old.done,
    marks: old.marks,
  };
  if (!examOf(m) || !written(m)) return;
  write(KEY, [...read<Mock[]>(KEY, []), m.done ? scored(m) : m]);
}

export const getMocks = () => {
  adopt();
  return read<Mock[]>(KEY, []).filter((m) => examOf(m));
};
const setMocks = (list: Mock[]) => write(KEY, list.slice(-200));
export const saveMock = (m: Mock) => {
  const list = getMocks();
  const i = list.findIndex((x) => x.id === m.id);
  setMocks(i < 0 ? [...list, m] : list.map((x) => (x.id === m.id ? m : x)));
};
export const dropMock = (id: string) => setMocks(getMocks().filter((m) => m.id !== id));

/** Bốc một đề khác với đề của lần gần nhất. */
export function newMock() {
  const last = getMocks().at(-1)?.exam;
  const pool = exams.filter((e) => e.id !== last);
  const at = Date.now();
  const m: Mock = {
    id: at.toString(36),
    exam: pool[Math.floor(Math.random() * pool.length)].id,
    at,
    elapsed: 0,
    answers: [],
  };
  saveMock(m);
  return m;
}
