import { byId } from './bank';

export type Work = {
  ids: string[];
  answers: Record<string, string>;
  /** Điểm tự chỉnh cho câu điền từ và trả lời ngắn. */
  marks: Record<string, number>;
};
export type Practice = Work & { shown: Record<string, true>; i: number; done?: boolean };
export type Mock = Work & { id: string; at: number; elapsed: number; submitted?: boolean };

const memory = new Map<string, string>();

export function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key) ?? memory.get(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function write(key: string, value: unknown) {
  const raw = JSON.stringify(value);
  memory.set(key, raw);
  try {
    localStorage.setItem(key, raw);
  } catch {
    // chế độ riêng tư: giữ tạm trong bộ nhớ
  }
}

const K = { progress: 'bas1:progress', practice: 'bas1:practice', mocks: 'bas1:mocks' };
const intact = (w: Work) => w.ids.length > 0 && w.ids.every((id) => byId.has(id));

/** Kết quả lần gần nhất của từng câu, 0..1. */
export const getProgress = () => read<Record<string, number>>(K.progress, {});
export const saveProgress = (patch: Record<string, number>) =>
  write(K.progress, { ...getProgress(), ...patch });

export const getPractice = () => {
  const p = read<Practice | null>(K.practice, null);
  return p && intact(p) ? p : null;
};
export const savePractice = (p: Practice) => write(K.practice, p);

export const getMocks = () => read<Mock[]>(K.mocks, []).filter(intact);
export const saveMock = (m: Mock) =>
  write(K.mocks, [...getMocks().filter((x) => x.id !== m.id), m].slice(-300));
