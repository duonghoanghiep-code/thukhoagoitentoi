import type { Gap, Question } from './bank';

/* ---------- Điền từ ---------- */

const NUMBERS: Record<string, string> = {
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  ten: '10',
  eleven: '11',
};

const plain = (s: string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[‘’`´]/g, "'")
    .replace(/&/g, ' and ')
    .replace(/\./g, '')
    .replace(/[^\p{L}\p{N}'/]+/gu, ' ')
    .trim();

/** Bỏ qua viết hoa, khoảng trắng, dấu câu, gạch nối, mạo từ đầu, -ise/-ize, five/5. */
function normalize(s: string): string {
  return plain(s)
    .replace(/^(the|a|an) /, '')
    .replace(/\b2\/3\b/g, 'two thirds')
    .replace(/is(e|es|ed|ing|ation)\b/g, 'iz$1')
    .split(' ')
    .map((w) => NUMBERS[w] ?? w)
    .join('');
}

export const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
export const GAP_LIMIT = 3;

export function gapCorrect(q: Gap, value: string): boolean {
  if (!value.trim() || (q.s === 3 && wordCount(value) > GAP_LIMIT)) return false;
  // trả lời bằng cụm từ: "language and logic" cũng là "logic and language"
  const key = (s: string) =>
    normalize(
      q.s === 6
        ? plain(s)
            .replace(/^(the|a|an) /, '')
            .split(' ')
            .sort()
            .join(' ')
        : s,
    );
  const v = key(value);
  return [...q.a, ...(q.alt ?? [])].some((a) => key(a) === v);
}

/* ---------- Trả lời ngắn: so ý với đáp án mẫu ---------- */

const STOP = new Set(
  `a an the and or but nor so yet of in on at to from by with for as into onto over under about between
  among through during before after than then that this these those there here it its it's they them
  their he she his her him we our us you your i who whom whose which what when where why how is are was
  were be been being am do does did done doing have has had having can could will would shall should may
  might must not no also only just very more most much many some any all both each every other another
  such same own up out if because while although though however still even one`
    .split(/\s+/)
    .filter(Boolean),
);

const SYNONYMS: Record<string, string> = {
  america: 'usa',
  american: 'usa',
  britain: 'uk',
  british: 'uk',
  england: 'english',
  parliamentary: 'parliament',
  king: 'monarch',
  queen: 'monarch',
  crown: 'monarch',
  monarchy: 'monarch',
  people: 'person',
  citizen: 'person',
  pupil: 'student',
  child: 'student',
  children: 'student',
  law: 'law',
  legislation: 'law',
  act: 'law',
  begin: 'start',
  began: 'start',
  begun: 'start',
  finish: 'end',
  finished: 'end',
  merge: 'join',
  unite: 'join',
  united: 'join',
  combine: 'join',
  create: 'create',
  form: 'create',
  establish: 'create',
  found: 'create',
  big: 'large',
  huge: 'large',
  nation: 'country',
  company: 'business',
  firm: 'business',
  firms: 'business',
  labor: 'labour',
  job: 'work',
  employment: 'work',
  wealthy: 'rich',
  won: 'win',
  fought: 'fight',
  chose: 'choose',
  chosen: 'choose',
  gave: 'give',
  given: 'give',
  made: 'make',
  became: 'become',
  led: 'lead',
  sold: 'sell',
  grew: 'grow',
  grown: 'grow',
  kept: 'keep',
  left: 'leave',
  held: 'hold',
  black: 'black',
  african: 'black',
};

function stem(w: string): string {
  w = w.replace(/'s?$/, '').replace(/is(e|es|ed|ing|ation)$/, 'iz$1');
  if (SYNONYMS[w]) return SYNONYMS[w];
  let r = w;
  if (r.length > 4) {
    r = r
      .replace(/ies$/, 'y')
      .replace(/(ss|sh|ch|x)es$/, '$1')
      .replace(/([^s])s$/, '$1');
  }
  if (SYNONYMS[r]) return SYNONYMS[r];
  if (r.length > 5) r = r.replace(/(ing|ed|ly|ment|ation|ion)$/, '');
  r = r.replace(/e$/, '');
  return SYNONYMS[r] ?? SYNONYMS[r + 'e'] ?? r;
}

function near(a: string, b: string): boolean {
  if (a === b) return true;
  const long = Math.max(a.length, b.length);
  if (Math.min(a.length, b.length) < 5) return false;
  let p = 0;
  while (p < a.length && a[p] === b[p]) p++;
  if (p >= 5 && p >= long * 0.7) return true;
  // sai một ký tự
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

export type Piece = { text: string; hit: boolean };
type Token = { text: string; stem: string | null };

const PLACES: [RegExp, string][] = [
  [/^(?:United States(?: of America)?|U\.S\.(?:A\.)?|USA?)$/, 'usa'],
  [/^(?:United Kingdom|Great Britain|U\.K\.|UK)$/i, 'uk'],
];
const TOKEN =
  /\b(?:United States(?: of America)?|United Kingdom|Great Britain)\b|\bU\.S\.(?:A\.)?|\bU\.K\.|[\p{L}\p{N}'’]+|[^\p{L}\p{N}'’]+/gu;

/** Tách chữ nhưng giữ nguyên mọi ký tự, để tô lại đúng văn bản gốc. */
function tokenize(s: string): Token[] {
  return (s.replace(/\*/g, '').match(TOKEN) ?? []).map((text) => {
    const place = PLACES.find(([re]) => re.test(text));
    if (place) return { text, stem: place[1] };
    const w = text.toLowerCase().replace(/’/g, "'");
    if (!/[\p{L}\p{N}]/u.test(w) || STOP.has(w)) return { text, stem: null };
    return { text, stem: stem(w) };
  });
}

export type ShortResult = { pct: number; model: Piece[]; mine: Piece[] };

/**
 * Tỉ lệ ý chính của đáp án mẫu có trong câu trả lời. Từ đã có sẵn trong câu hỏi tính rất nhẹ;
 * tên riêng và con số tính nặng hơn. Trùng 55% từ khóa được xem là đủ ý, vì không ai viết giống hệt.
 */
export function compareShort(question: string, model: string, answer: string): ShortResult {
  const m = tokenize(model);
  const a = tokenize(answer);
  const asked = tokenize(question).flatMap((t) => t.stem ?? []);
  const mine = [...new Set(a.flatMap((t) => t.stem ?? []))];
  const inQuestion = (s: string) => asked.some((x) => near(x, s));

  const seen = new Map<string, boolean>();
  let total = 0;
  let got = 0;
  m.forEach((t, i) => {
    if (!t.stem || seen.has(t.stem)) return;
    const hit = mine.some((x) => near(x, t.stem!));
    seen.set(t.stem, hit);
    const name = /\d/.test(t.text) || (/^\p{Lu}/u.test(t.text) && i > 0);
    const w = inQuestion(t.stem) ? 0.15 : name ? 1.4 : 1;
    total += w;
    if (hit) got += w;
  });
  const keys = [...seen.keys()];
  return {
    pct: total ? Math.min(100, Math.round((got / total / 0.55) * 100)) : 0,
    model: m.map((t) => ({
      text: t.text,
      hit: !!t.stem && !!seen.get(t.stem) && !inQuestion(t.stem),
    })),
    mine: a.map((t) => ({
      text: t.text,
      hit: !!t.stem && !inQuestion(t.stem) && keys.some((k) => near(k, t.stem!)),
    })),
  };
}

export const suggestMark = (pct: number) => (pct >= 60 ? 1 : pct >= 30 ? 0.5 : 0);

/* ---------- Chung ---------- */

/** Điểm 0..1. `mark` là điểm người học tự chỉnh, nếu có. */
export function score(q: Question, value = '', mark?: number): number {
  if (mark !== undefined) return mark;
  switch (q.s) {
    case 1:
    case 5:
      return value !== '' && Number(value) === q.a ? 1 : 0;
    case 2:
      return value !== '' && (value === 'T') === q.a ? 1 : 0;
    case 3:
    case 6:
      return gapCorrect(q, value) ? 1 : 0;
    case 4:
      return value.trim() ? suggestMark(compareShort(q.q, q.a, value).pct) : 0;
  }
}
