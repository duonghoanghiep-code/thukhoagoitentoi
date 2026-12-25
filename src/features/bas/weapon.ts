import raw from '@/content/bas/weapon.txt?raw';

export type Quote = { page: string; text: string };

const curly = (s: string) =>
  s
    .replace(/(^|[\s(*])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/'/g, '’');

/**
 * Trích BAS_WEAPON cho từng câu. Định dạng weapon.txt: `# chương`, rồi từng cặp dòng
 * `@trang | số các câu dùng đoạn này` và đoạn trích. Trang ghi `CB` là của coursebook.
 */
const byQuestion = new Map<string, Quote[]>();
let chapter = '';
let head: { page: string; ids: string[] } | null = null;
for (const line of raw.split('\n')) {
  if (line.startsWith('# ')) chapter = line.slice(2).trim();
  else if (line.startsWith('@')) {
    const [page, ids] = line.slice(1).split('|');
    const p = page.trim();
    head = { page: p.startsWith('CB') ? p : `W ${p}`, ids: ids.trim().split(/\s+/) };
  } else if (line && head) {
    const quote = { page: head.page, text: curly(line) };
    for (const n of head.ids) {
      const id = `${chapter}-${n}`;
      const list = byQuestion.get(id);
      if (list) list.push(quote);
      else byQuestion.set(id, [quote]);
    }
  }
}

export const quotesOf = (id: string) => byQuestion.get(id) ?? [];
