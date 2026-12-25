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
