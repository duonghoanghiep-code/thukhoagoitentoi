import type { Word } from '@/features/bas/essay/essays';
import { needed, type Doc } from '@/features/bas/essay/recite';

/** Mục lục theo file "Mục lục biên soạn câu trả lời mẫu". `asked`: đã từng ra ở Câu 1 hoặc 2. */
export type Item = { code: string; short: string; title: string; asked: boolean };
export type Chapter = { n: number; title: string; items: Item[] };

const chapter = (n: number, title: string, rows: string): Chapter => ({
  n,
  title,
  items: rows
    .trim()
    .split('\n')
    .map((row, i) => {
      const [short, full] = row.split('|').map((x) => x.trim());
      return {
        code: `${n}.${i + 1}`,
        short: short.replace('*', ''),
        title: full,
        asked: short.endsWith('*'),
      };
    }),
});

export const chapters: Chapter[] = [
  chapter(
    1,
    'Nhập môn',
    `Khái niệm, ý nghĩa*|Khái niệm tư tưởng Hồ Chí Minh và ý nghĩa của việc học tập môn học`,
  ),
  chapter(
    2,
    'Cơ sở, hình thành, phát triển',
    `Cơ sở thực tiễn*|Cơ sở thực tiễn hình thành tư tưởng Hồ Chí Minh
Cơ sở lý luận*|Cơ sở lý luận hình thành tư tưởng Hồ Chí Minh
Nhân tố chủ quan|Nhân tố chủ quan Hồ Chí Minh
Quá trình*|Quá trình hình thành và phát triển tư tưởng Hồ Chí Minh
Giá trị|Giá trị tư tưởng Hồ Chí Minh`,
  ),
  chapter(
    3,
    'Độc lập dân tộc và chủ nghĩa xã hội',
    `Độc lập dân tộc|Vấn đề độc lập dân tộc
Quyền thiêng liêng*|Độc lập, tự do là quyền thiêng liêng, bất khả xâm phạm của tất cả các dân tộc
Tự do, hạnh phúc|Độc lập dân tộc phải gắn liền với tự do, hạnh phúc của nhân dân
Độc lập thật sự|Độc lập dân tộc phải là nền độc lập thật sự, hoàn toàn và triệt để
Thống nhất|Độc lập dân tộc gắn liền với thống nhất và toàn vẹn lãnh thổ
Giải phóng dân tộc*|Về cách mạng giải phóng dân tộc
Cách mạng vô sản*|Cách mạng giải phóng dân tộc muốn thắng lợi phải đi theo con đường cách mạng vô sản
Đảng lãnh đạo*|Cách mạng giải phóng dân tộc, trong điều kiện của Việt Nam, muốn thắng lợi phải do Đảng Cộng sản lãnh đạo
Đại đoàn kết*|Cách mạng giải phóng dân tộc phải dựa trên lực lượng đại đoàn kết toàn dân tộc, lấy liên minh công - nông làm nền tảng
Chủ động, sáng tạo*|Cách mạng giải phóng dân tộc cần chủ động, sáng tạo, có khả năng giành thắng lợi trước cách mạng vô sản ở chính quốc
Bạo lực cách mạng|Cách mạng giải phóng dân tộc phải được tiến hành bằng phương pháp bạo lực cách mạng
Chủ nghĩa xã hội|Tư tưởng Hồ Chí Minh về chủ nghĩa xã hội
Xây dựng CNXH|Tư tưởng Hồ Chí Minh về xây dựng chủ nghĩa xã hội ở Việt Nam
Thời kỳ quá độ|Tư tưởng Hồ Chí Minh về thời kỳ quá độ lên chủ nghĩa xã hội ở Việt Nam
Độc lập và CNXH|Tư tưởng Hồ Chí Minh về mối quan hệ giữa độc lập dân tộc và chủ nghĩa xã hội`,
  ),
  chapter(
    4,
    'Đảng và Nhà nước',
    `Vai trò của Đảng*|Tính tất yếu và vai trò lãnh đạo của Đảng Cộng sản Việt Nam
Đạo đức, văn minh|Đảng là đạo đức, là văn minh
Nguyên tắc Đảng|Những vấn đề nguyên tắc trong hoạt động của Đảng
Cán bộ, đảng viên|Xây dựng đội ngũ cán bộ, đảng viên
Nhà nước dân chủ*|Nhà nước dân chủ
Pháp quyền|Nhà nước pháp quyền
Trong sạch|Nhà nước trong sạch, vững mạnh`,
  ),
  chapter(
    5,
    'Đại đoàn kết và đoàn kết quốc tế',
    `Đại đoàn kết*|Tư tưởng Hồ Chí Minh về đại đoàn kết toàn dân tộc
Vai trò, lực lượng*|Vai trò và lực lượng của khối đại đoàn kết toàn dân tộc
Điều kiện|Điều kiện để xây dựng khối đại đoàn kết toàn dân tộc
Mặt trận|Hình thức, nguyên tắc tổ chức của khối đại đoàn kết toàn dân tộc - Mặt trận dân tộc thống nhất
Phương thức|Phương thức xây dựng khối đại đoàn kết dân tộc
Đoàn kết quốc tế|Tư tưởng Hồ Chí Minh về đoàn kết quốc tế
Nguyên tắc quốc tế|Nguyên tắc đoàn kết quốc tế`,
  ),
  chapter(
    6,
    'Văn hóa, đạo đức, con người',
    `Văn hóa|Quan điểm của Hồ Chí Minh về vai trò của văn hóa
Đạo đức là gốc|Đạo đức là gốc, là nền tảng tinh thần của xã hội, của người cách mạng
Chuẩn mực đạo đức*|Quan điểm của Hồ Chí Minh về những chuẩn mực đạo đức cách mạng
Xây dựng đạo đức*|Quan điểm của Hồ Chí Minh về những nguyên tắc xây dựng đạo đức cách mạng
Con người|Tư tưởng Hồ Chí Minh về con người`,
  ),
];

export const items = chapters.flatMap((c) => c.items);

/* ---------- Bài mẫu ---------- */

/** `text` không còn dấu `*`; `italic` là các khoảng in nghiêng [đầu, cuối). */
export type Block = { heading: boolean; text: string; italic: [number, number][] };

const files = import.meta.glob<string>('/src/content/tthcm/*.txt', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const samples = import.meta.glob<string>('/src/content/tthcm/mau/*.txt', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function parse(raw: string): Block[] {
  return raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const heading = line.startsWith('## ');
      const italic: [number, number][] = [];
      let text = '';
      (heading ? line.slice(3) : line).split('*').forEach((part, i) => {
        if (i % 2) italic.push([text.length, text.length + part.length]);
        text += part;
      });
      return { heading, text, italic };
    });
}

const source = (code: string) => files[`/src/content/tthcm/${code}.txt`];

/** Dòng `# ` đầu file là chủ đề lớn, đúng theo bài. */
export const topic = (code: string) => source(code)?.match(/^# (.+)$/m)?.[1];

export const lesson = (code: string): Block[] | null => {
  const raw = source(code);
  return raw ? parse(raw.replace(/^# .*$/m, '')) : null;
};

/** Bài mẫu dạng văn bản trơn để chấm: mã đang học, hoặc kho bài mẫu dùng cho thi thử. */
export function sample(code: string): string | null {
  const raw = source(code) ?? samples[`/src/content/tthcm/mau/${code}.txt`];
  return raw
    ? parse(raw.replace(/^# .*$/m, ''))
        .map((b) => b.text)
        .join('\n')
    : null;
}

/* ---------- Bài để gõ ---------- */

/** Tách từ; dấu câu đứng riêng được dính vào từ trước. */
export function words(text: string, italic: [number, number][] = []): Word[] {
  const out: Word[] = [];
  let at = 0;
  for (const chars of text.split(' ')) {
    const last = out[out.length - 1];
    if (chars && ![...chars].some(needed) && last) last.chars += ` ${chars}`;
    else if (chars) {
      const mid = at + chars.length / 2;
      out.push({ chars, italic: italic.some(([a, b]) => mid >= a && mid < b), ends: false });
    }
    at += chars.length + 1;
  }
  if (out.length) out[out.length - 1].ends = true;
  return out;
}

/** Học bài: mỗi đoạn văn một chặng. */
export function essayDoc(code: string, blocks: Block[]): Doc {
  let heading = 'Mở bài';
  const paragraphs: Doc['paragraphs'] = [];
  for (const b of blocks) {
    if (b.heading) heading = b.text;
    else paragraphs.push({ cue: heading, words: words(b.text, b.italic) });
  }
  return { key: `tthcm:bai:${code}`, vi: true, paragraphs };
}

/* ---------- Sơ đồ tư duy ---------- */

/**
 * Một ô trên sơ đồ. Chữ lấy nguyên văn từ bài mẫu, không rút gọn: `text` là các đoạn hiện sẵn,
 * `rest` là những câu còn lại của đoạn, bấm vào ô mới hiện.
 */
export type Node = {
  tag: string;
  text: Block[];
  rest?: Block;
  children?: Node[];
};

const slice = (b: Block, from: number, to: number): Block => ({
  heading: b.heading,
  text: b.text.slice(from, to),
  italic: b.italic
    .filter(([x, y]) => x < to && y > from)
    .map(([x, y]) => [Math.max(x, from) - from, Math.min(y, to) - from]),
});

/** Cắt đoạn thành từng câu, giữ nguyên chữ. */
function sentences(b: Block): Block[] {
  const out: Block[] = [];
  let from = 0;
  for (const m of b.text.matchAll(/[.?!]["”]?\s+(?=[“"]?\p{Lu})/gu)) {
    const end = m.index + m[0].trimEnd().length;
    out.push(slice(b, from, end));
    from = m.index + m[0].length;
  }
  out.push(slice(b, from, b.text.length));
  return out;
}

/** Ô gồm câu đầu của đoạn; phần sau để trong `rest`. */
function leaf(tag: string, b: Block): Node {
  const [first] = sentences(b);
  const at = first.text.length + 1;
  return { tag, text: [first], rest: at < b.text.length ? slice(b, at, b.text.length) : undefined };
}

export function mindMap(code: string): Node | null {
  const blocks = lesson(code);
  const title = topic(code);
  if (!blocks || !title) return null;
  const intro: Block[] = [];
  const sections: { head: Block; body: Block[] }[] = [];
  for (const b of blocks) {
    if (b.heading) sections.push({ head: b, body: [] });
    else if (sections.length) sections[sections.length - 1].body.push(b);
    else intro.push(b);
  }
  return {
    tag: 'Chủ đề lớn',
    text: [{ heading: true, text: title, italic: [] }],
    children: [
      ...intro.map((b): Node => ({ tag: 'Mở bài', text: [b] })),
      ...sections.map(({ head, body }, i): Node => {
        const n = i + 1;
        // phần chỉ có một đoạn thì mỗi câu là một luận cứ
        const single = body.length === 1;
        const lead = single ? [] : body.slice(0, 1);
        const rows = single ? sentences(body[0]) : body.slice(1);
        return {
          tag: `Luận điểm ${n}`,
          text: [head, ...lead],
          children: rows.map((b, k) => {
            // câu cuối gói lại cả đoạn thì là tiểu kết, không phải luận cứ
            const closing = single && k === rows.length - 1 && /^(Đó là|Tóm lại)/.test(b.text);
            const kind =
              closing || /^Như vậy/.test(b.text)
                ? 'Tiểu kết'
                : /^Song/.test(b.text)
                  ? 'Nhận xét'
                  : 'Luận cứ';
            return leaf(`${kind} ${n}.${k + 1}`, b);
          }),
        };
      }),
    ],
  };
}

/** Học dàn: mỗi nhánh lớn một chặng, gõ đúng chữ trong ô của nhánh rồi tới các ô con. */
export function outlineDoc(code: string) {
  const root = mindMap(code);
  if (!root?.children) return null;
  /** Ô nào hiện ra khi chặng `p` đã gõ đủ `end` từ. */
  const marks: { id: string; p: number; end: number }[] = [];
  const paragraphs = root.children.map((branch, p) => {
    const list: Word[] = [];
    const add = (node: Node, id: string) => {
      list.push(...node.text.flatMap((b) => words(b.text, b.italic)));
      marks.push({ id, p, end: list.length });
    };
    add(branch, `${p}`);
    branch.children?.forEach((c, k) => add(c, `${p}.${k}`));
    return { cue: branch.tag, words: list };
  });
  const doc: Doc = { key: `tthcm:dan2:${code}`, vi: true, paragraphs };
  return { doc, marks };
}
