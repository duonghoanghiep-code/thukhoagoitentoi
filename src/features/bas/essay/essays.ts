import raw from '@/content/bas/part2.txt?raw';

const ROLES = {
  H: 'Hook',
  B: 'Background',
  T: 'Thesis',
  P: 'Topic sentence',
  E: 'Evidence',
  X: 'Explanation',
  C: 'Concession',
  L: 'Closing',
};
type RoleKey = keyof typeof ROLES;

export type Sentence = {
  key: RoleKey;
  role: string;
  en: string;
  vi: string;
  phrases: [en: string, vi: string][];
};
/** `chars` là chữ đúng như trong bài, kể cả dấu câu dính liền. */
export type Word = { chars: string; italic: boolean; ends: boolean };
export type Paragraph = { cue: string; sentences: Sentence[]; words: Word[] };
export type Essay = { n: number; topic: string; prompt: string[]; paragraphs: Paragraph[] };

function toWords(en: string): Word[] {
  let italic = false;
  const parts = en.split(' ');
  return parts.map((p, i) => {
    const opens = p.startsWith('*') || /^[“‘]\*/.test(p);
    if (opens) italic = true;
    const word = { chars: p.replaceAll('*', ''), italic, ends: i === parts.length - 1 };
    if (p.replace(/^[“‘]?\*/, '').includes('*') || (!opens && p.includes('*'))) italic = false;
    return word;
  });
}

/**
 * Định dạng part2.txt: `# số | chủ đề`, `? đề bài`, `## ý chính của đoạn`,
 * rồi mỗi câu một dòng `vai trò | câu | nghĩa | cụm=nghĩa; cụm=nghĩa`.
 */
function parse(text: string): Essay[] {
  const out: Essay[] = [];
  for (const line of text.split('\n')) {
    const l = line.trim();
    const essay = out[out.length - 1];
    if (!l) continue;
    if (l.startsWith('## ')) essay.paragraphs.push({ cue: l.slice(3), sentences: [], words: [] });
    else if (l.startsWith('# ')) {
      const [n, topic] = l.slice(2).split('|');
      out.push({ n: Number(n), topic: topic.trim(), prompt: [], paragraphs: [] });
    } else if (l.startsWith('? ')) essay.prompt.push(l.slice(2));
    else {
      const [key, en, vi, phrases] = l.split('|').map((x) => x.trim());
      const p = essay.paragraphs[essay.paragraphs.length - 1];
      p.sentences.push({
        key: key as RoleKey,
        role: ROLES[key as RoleKey],
        en,
        vi,
        phrases: phrases
          .split(';')
          .filter((x) => x.trim())
          .map((x) => x.split('=').map((y) => y.trim()) as [string, string]),
      });
      p.words.push(...toWords(en));
    }
  }
  return out;
}

export const essays = parse(raw);

/** Câu xương sống của đoạn: luận điểm hoặc câu chủ đề. */
export const keySentence = (p: Paragraph) =>
  p.sentences.find((s) => s.key === 'T' || s.key === 'P') ?? p.sentences[0];
