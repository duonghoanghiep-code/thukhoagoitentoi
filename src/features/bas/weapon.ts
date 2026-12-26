import rawTables from '@/content/bas/weapon-tables.txt?raw';
import raw from '@/content/bas/weapon.txt?raw';

export type Table = { head: string[]; rows: string[][] };
export type Quote = { page: string; text: string } | { page: string; table: Table };

const curly = (s: string) =>
  s
    .replace(/(^|[\s(*])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/'/g, '’');

/** weapon-tables.txt: `= số bảng @trang`, dòng tiêu đề, rồi các dòng; ô cách nhau bằng `|`. */
const tables = new Map<string, Table & { page: string }>();
for (const block of rawTables.split(/^= /m).slice(1)) {
  const [title, ...lines] = block.trimEnd().split('\n');
  const [no, page] = title.split('@');
  const [head, ...rows] = lines.map((l) => l.split('|').map((c) => curly(c.trim())));
  tables.set(no.trim(), { page: page.trim(), head, rows });
}

/** `1-3,5` thành các chỉ số dòng, tính từ 0. */
const rowsOf = (spec: string) =>
  spec.split(',').flatMap((part) => {
    const [a, b = a] = part.split('-').map(Number);
    return Array.from({ length: b - a + 1 }, (_, i) => a + i - 1);
  });

type Entry = { page: string; text: string } | { page: string; no: string; rows: Set<number> };

/**
 * weapon.txt: `# chương`, rồi từng cặp dòng `@trang | số các câu dùng đoạn này` và đoạn trích,
 * hoặc `[bảng:dòng]`. Trang ghi `CB` là của coursebook, `SG` là Official Study Guide, tên khác là nguồn trên mạng (diễn đạt lại).
 */
const byQuestion = new Map<string, Entry[]>();
let chapter = '';
let head: { page: string; ids: string[] } | null = null;
for (const line of raw.split('\n')) {
  if (line.startsWith('# ')) chapter = line.slice(2).trim();
  else if (line.startsWith('@')) {
    const [page, ids] = line.slice(1).split('|');
    const p = page.trim();
    head = { page: /^\D/.test(p) ? p : `W ${p}`, ids: ids.trim().split(/\s+/) };
  } else if (line && head) {
    const ref = /^\[(\d+):([\d,-]+)\]$/.exec(line);
    for (const n of head.ids) {
      const id = `${chapter}-${n}`;
      const list = byQuestion.get(id) ?? [];
      byQuestion.set(id, list);
      if (!ref) {
        list.push({ page: head.page, text: curly(line) });
        continue;
      }
      // cùng một bảng thì gộp dòng, không lặp lại tiêu đề
      const same = list.find((x) => 'no' in x && x.no === ref[1]);
      if (same && 'no' in same) rowsOf(ref[2]).forEach((r) => same.rows.add(r));
      else list.push({ page: head.page, no: ref[1], rows: new Set(rowsOf(ref[2])) });
    }
  }
}

export const quotesOf = (id: string): Quote[] =>
  (byQuestion.get(id) ?? []).map((x) => {
    if ('text' in x) return x;
    const t = tables.get(x.no)!;
    return { page: x.page, table: { head: t.head, rows: t.rows.filter((_, i) => x.rows.has(i)) } };
  });
