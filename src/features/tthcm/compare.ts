/** So bài viết với bài mẫu theo từng từ. Bỏ qua viết hoa, dấu câu và vị trí đặt dấu thanh. */
export type Op = { kind: 'same' | 'miss' | 'extra'; word: string; br?: boolean };

const TONE = /[\u0300\u0301\u0303\u0309\u0323]/g;
const norm = (w: string) => {
  const d = w.toLowerCase().normalize('NFD');
  return d.replace(TONE, '').replace(/[^\p{L}\p{M}\p{N}]/gu, '') + (d.match(TONE)?.join('') ?? '');
};

function split(text: string) {
  const out: { word: string; key: string; br: boolean }[] = [];
  for (const line of text.split('\n')) {
    let first = true;
    for (const word of line.split(/\s+/)) {
      const key = norm(word);
      if (!key) continue;
      out.push({ word, key, br: first });
      first = false;
    }
  }
  return out;
}

export function compare(sample: string, mine: string) {
  const a = split(sample);
  const b = split(mine);
  const w = b.length + 1;
  const t = new Uint16Array((a.length + 1) * w);
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      t[i * w + j] =
        a[i].key === b[j].key
          ? t[(i + 1) * w + j + 1] + 1
          : Math.max(t[(i + 1) * w + j], t[i * w + j + 1]);

  const pairs: [number, number][] = [];
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i].key === b[j].key) pairs.push([i++, j++]);
    else if (t[(i + 1) * w + j] >= t[i * w + j + 1]) i++;
    else j++;
  }
  // một từ trùng lẻ loi thường chỉ là ngẫu nhiên ("của", "là"), không tính
  const near = (p?: [number, number], q?: [number, number]) =>
    !!p && !!q && q[0] - p[0] === 1 && q[1] - p[1] === 1;
  const kept = pairs.filter((p, k) => near(pairs[k - 1], p) || near(p, pairs[k + 1]));

  const ops: Op[] = [];
  let i = 0;
  let j = 0;
  let miss = 0;
  let extra = 0;
  let wrong = 0;
  for (const [x, y] of [...kept, [a.length, b.length]]) {
    const gone = x - i;
    const added = y - j;
    const both = Math.min(gone, added);
    wrong += both;
    miss += gone - both;
    extra += added - both;
    while (j < y) ops.push({ kind: 'extra', word: b[j++].word });
    while (i < x) ops.push({ kind: 'miss', word: a[i].word, br: a[i++].br });
    if (x < a.length) {
      ops.push({ kind: 'same', word: a[x].word, br: a[x].br });
      i++;
      j++;
    }
  }
  const total = a.length + b.length;
  return {
    ops,
    miss,
    extra,
    wrong,
    ratio: total ? (2 * kept.length) / total : 0,
  };
}
