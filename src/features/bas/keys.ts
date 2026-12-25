import type { Question } from './bank';

/** A W S D lần lượt là bốn phương án A B C D. Theo vị trí phím nên không vướng bộ gõ tiếng Việt. */
const CHOICE: Record<string, string> = {
  KeyA: '0',
  KeyW: '1',
  KeyS: '2',
  KeyD: '3',
  KeyB: '1',
  KeyC: '2',
  Digit1: '0',
  Digit2: '1',
  Digit3: '2',
  Digit4: '3',
};
const TRUE_FALSE: Record<string, string> = { KeyA: 'T', KeyD: 'F', KeyT: 'T', KeyF: 'F' };

export const byKey = (q: Question) => q.s === 1 || q.s === 2;

/** Câu trả lời ứng với phím vừa bấm, nếu có. */
export const answerOf = (q: Question, code: string): string | undefined =>
  q.s === 1 ? CHOICE[code] : q.s === 2 ? TRUE_FALSE[code] : undefined;

/** Bỏ qua khi đang gõ chữ, giữ phím hoặc dùng phím tắt của trình duyệt. */
export const ignored = (e: KeyboardEvent) =>
  e.ctrlKey ||
  e.metaKey ||
  e.altKey ||
  e.repeat ||
  e.target instanceof HTMLInputElement ||
  e.target instanceof HTMLTextAreaElement;
