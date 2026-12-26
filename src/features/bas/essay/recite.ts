import { read, write } from '../store';
import type { Word } from './essays';

/** Một bài để gõ. `key` là chỗ lưu riêng; `vi` bật cách nhận phím cho tiếng Việt. */
export type Doc = {
  n?: number;
  key?: string;
  vi?: boolean;
  paragraphs: { cue: string; words: Word[] }[];
};

/** 1: gợi ý chữ cái đầu. 2: chỉ số ô. */
export type Level = 1 | 2;

export type Recite = {
  level: Level;
  /** Đoạn đang gõ. */
  at: number;
  /** Số từ đã gõ của từng đoạn. */
  pos: number[];
  /** Những từ bị vấp của từng đoạn. */
  slips: number[][];
  /** Vị trí ký tự kế tiếp trong từ đang gõ. */
  typed: number;
  /** Số lần gõ sai trong từ đang gõ, và sai liên tiếp ở ký tự đang gõ. */
  misses: number;
  streak: number;
  peek: boolean;
};

export const needed = (c: string) => /[\p{L}\p{N}]/u.test(c);

/** Ký tự kế tiếp cần gõ, tính từ `i`. Dấu câu tự điền. */
export function nextKey(chars: string, i: number): number {
  while (i < chars.length && !needed(chars[i])) i++;
  return i;
}

const fresh = { typed: 0, misses: 0, streak: 0, peek: false };

export const blank = (e: Doc, level: Level): Recite => ({
  level,
  at: 0,
  pos: e.paragraphs.map(() => 0),
  slips: e.paragraphs.map(() => []),
  ...fresh,
});

export const isDone = (e: Doc, s: Recite) =>
  e.paragraphs.every((p, i) => s.pos[i] >= p.words.length);

export const totalWords = (e: Doc) => e.paragraphs.reduce((t, p) => t + p.words.length, 0);
export const typedWords = (s: Recite) => s.pos.reduce((a, b) => a + b, 0);
export const accuracy = (s: Recite) => {
  const n = typedWords(s);
  return n ? Math.floor((1 - s.slips.reduce((t, x) => t + x.length, 0) / n) * 100) : 0;
};

/** Chữ cái không dấu: "ở" → "o", "Đ" → "d". */
export const bare = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();

/**
 * Bộ gõ tiếng Việt có thể biến "as" thành "á". Trả về mọi phím có thể đã tạo ra ký tự này,
 * để gõ đúng vẫn được tính đúng khi quên tắt bộ gõ.
 */
function keysOf(c: string): string[] {
  const l = c.toLowerCase();
  if (/^[a-z0-9]$/.test(l)) return [l];
  if (l === 'đ') return ['d'];
  const d = l.normalize('NFD');
  if (!/^[a-z]/.test(d) || d.length < 2) return [];
  const keys = [d[0]];
  const tone: Record<string, string> = {
    '\u0301': 's',
    '\u0300': 'f',
    '\u0309': 'r',
    '\u0303': 'x',
    '\u0323': 'j',
    '\u0306': 'w',
    '\u031b': 'w',
  };
  for (const m of d.slice(1)) if (tone[m]) keys.push(tone[m]);
  return keys;
}

export type Hit = 'ok' | 'word' | 'bad' | 'none';

/** Gõ một ký tự. `soft`: ký tự do bộ gõ phát lại, sai thì bỏ qua. */
export function press(e: Doc, s: Recite, c: string, soft: boolean): [Recite, Hit] {
  const words = e.paragraphs[s.at].words;
  const word = words[s.pos[s.at]];
  const keys = e.vi ? [bare(c)].filter((k) => /^[a-z0-9]$/.test(k)) : keysOf(c);
  if (!word || keys.length === 0) return [s, 'none'];

  const i = nextKey(word.chars, s.typed);
  const want = e.vi ? bare(word.chars[i]) : word.chars[i].toLowerCase();
  if (!keys.includes(want)) {
    if (soft || keys.length > 1) return [s, 'none'];
    // phím dấu Telex gõ sau khi chữ đã xong thì bỏ qua, không tính là sai
    if (e.vi && /^[sfrxjzwaeod]$/.test(keys[0])) return [s, 'none'];
    return [{ ...s, misses: s.misses + 1, streak: s.streak + 1 }, 'bad'];
  }
  const after = nextKey(word.chars, i + 1);
  if (after < word.chars.length) return [{ ...s, typed: after, streak: 0 }, 'ok'];

  // xong một từ
  const n = s.pos[s.at];
  const pos = s.pos.map((x, k) => (k === s.at ? x + 1 : x));
  const slips =
    s.peek || s.misses > 1 ? s.slips.map((x, k) => (k === s.at ? [...x, n] : x)) : s.slips;
  let at = s.at;
  if (pos[at] >= words.length) {
    const count = e.paragraphs.length;
    for (let k = 1; k < count; k++) {
      const j = (s.at + k) % count;
      if (pos[j] < e.paragraphs[j].words.length) {
        at = j;
        break;
      }
    }
  }
  return [{ ...s, ...fresh, at, pos, slips }, 'word'];
}

export const goTo = (s: Recite, at: number): Recite => ({ ...s, ...fresh, at });

export const redo = (s: Recite, at: number): Recite => ({
  ...s,
  ...fresh,
  at,
  pos: s.pos.map((x, k) => (k === at ? 0 : x)),
  slips: s.slips.map((x, k) => (k === at ? [] : x)),
});

/**
 * Gõ lại đoạn đang gõ. Gõ xong một đoạn thì đã tự sang đoạn mới còn trống,
 * nên khi chưa gõ gì ở đoạn này, "gõ lại" là gõ lại đoạn ngay trước.
 */
export function redoLast(s: Recite): Recite {
  if (s.pos[s.at] > 0 || s.typed > 0) return redo(s, s.at);
  for (let k = s.at - 1; k >= 0; k--) if (s.pos[k] > 0) return redo(s, k);
  return s;
}

/* ---------- Lưu ---------- */

const key = (e: Doc) => e.key ?? `bas2:recite:v2:${e.n}`;

export function getRecite(e: Doc): Recite {
  const s = read<Recite | null>(key(e), null);
  const ok =
    s &&
    s.pos?.length === e.paragraphs.length &&
    s.pos.every((x, i) => x <= e.paragraphs[i].words.length);
  return ok ? { ...s, ...fresh, level: s.level === 2 ? 2 : 1 } : blank(e, 1);
}
export const saveRecite = (e: Doc, s: Recite) => write(key(e), s);
