import { useEffect, useRef, useState, type ReactNode } from 'react';
import { read, write } from '@/features/bas/store';
import { Cross } from '@/features/bas/ui';
import type { Block } from './lessons';

const COLORS = [
  { id: 'vang', name: 'Vàng', css: '#f8e39b' },
  { id: 'xanh', name: 'Xanh', css: '#d3e8c8' },
  { id: 'hong', name: 'Hồng', css: '#f7d3cc' },
  { id: 'lam', name: 'Lam', css: '#cfe2ee' },
];

/** Đoạn được tô: khối `b`, ký tự [from, to). Có `note` là có ghi chú bên lề. */
type Mark = { id: string; b: number; from: number; to: number; color: string; note?: string };
type Pick = { x: number; y: number; spans: { b: number; from: number; to: number }[] };

/** Cắt đoạn văn tại mọi ranh giới của in nghiêng và chỗ tô. */
function paint(block: Block, marks: Mark[], focus: string | null): ReactNode[] {
  const cuts = new Set([0, block.text.length]);
  block.italic.forEach(([a, b]) => cuts.add(a).add(b));
  marks.forEach((m) => cuts.add(m.from).add(m.to));
  const at = [...cuts].sort((a, b) => a - b);
  return at.slice(0, -1).map((from, i) => {
    const to = at[i + 1];
    const italic = block.italic.some(([a, b]) => from >= a && to <= b);
    const mark = [...marks].reverse().find((m) => m.from <= from && m.to >= to);
    return (
      <span
        key={from}
        data-mark={mark?.id}
        className={`${italic ? 'italic' : ''} ${mark?.note !== undefined ? 'border-b-2 border-bronze/60' : ''} ${mark && focus === mark.id ? 'ring-1 ring-bronze' : ''}`}
        style={mark && { backgroundColor: COLORS.find((c) => c.id === mark.color)?.css }}
      >
        {block.text.slice(from, to)}
      </span>
    );
  });
}

export function Notebook({
  code,
  title,
  blocks,
}: {
  code: string;
  title: string;
  blocks: Block[];
}) {
  const key = `tthcm:vo:${code}`;
  const [marks, setMarks] = useState(() => read<Mark[]>(key, []));
  const [pick, setPick] = useState<Pick | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const page = useRef<HTMLElement>(null);

  const save = (next: Mark[]) => {
    setMarks(next);
    write(key, next);
  };

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const measure = () => {
      const sel = window.getSelection();
      const box = page.current;
      if (!box || !sel || sel.isCollapsed || !sel.rangeCount) return setPick(null);
      const range = sel.getRangeAt(0);
      const spans: Pick['spans'] = [];
      box.querySelectorAll<HTMLElement>('[data-b]').forEach((el) => {
        if (!range.intersectsNode(el)) return;
        const offset = (node: Node, n: number) => {
          const r = document.createRange();
          r.selectNodeContents(el);
          r.setEnd(node, n);
          return r.toString().length;
        };
        const from = el.contains(range.startContainer)
          ? offset(range.startContainer, range.startOffset)
          : 0;
        const to = el.contains(range.endContainer)
          ? offset(range.endContainer, range.endOffset)
          : el.textContent!.length;
        if (to > from) spans.push({ b: Number(el.dataset.b), from, to });
      });
      if (!spans.length) return setPick(null);
      const r = range.getBoundingClientRect();
      const x = Math.min(Math.max(r.left + r.width / 2, 130), window.innerWidth - 130);
      // điện thoại có thanh chọn chữ ở trên, nên đặt bên dưới
      setPick({ x, y: Math.min(r.bottom + 10, window.innerHeight - 60), spans });
    };
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(measure, 120);
    };
    document.addEventListener('selectionchange', later);
    window.addEventListener('scroll', later, { passive: true });
    return () => {
      clearTimeout(timer);
      document.removeEventListener('selectionchange', later);
      window.removeEventListener('scroll', later);
    };
  }, []);

  const add = (color: string, note: boolean) => {
    if (!pick) return;
    const stamp = Date.now().toString(36);
    const added = pick.spans.map((s, i) => ({
      ...s,
      id: `${stamp}-${i}`,
      color,
      ...(note && i === 0 ? { note: '' } : {}),
    }));
    save([...marks, ...added]);
    if (note) setFresh(added[0].id);
    window.getSelection()?.removeAllRanges();
    setPick(null);
  };
  const erase = () => {
    if (!pick) return;
    save(
      marks.filter((m) => !pick.spans.some((s) => s.b === m.b && s.from < m.to && s.to > m.from)),
    );
    window.getSelection()?.removeAllRanges();
    setPick(null);
  };

  return (
    <div className="pt-8">
      <article
        ref={page}
        className="rounded-[26px] border border-line-2 bg-white px-5 py-8 shadow-[0_30px_60px_-48px_rgb(176_122_34/0.7)] sm:px-10 sm:py-12"
      >
        <h1 className="text-[24px] leading-snug text-bronze sm:text-[30px]">
          {code}. {title}
        </h1>
        <div className="flow-root lg:mr-[272px]">
          {blocks.map((block, b) => {
            const own = marks.filter((m) => m.b === b);
            const notes = own.filter((m) => m.note !== undefined);
            return (
              <div key={b} className="flex flex-col lg:block">
                {notes.length > 0 && (
                  <div className="order-2 space-y-2 pb-2 lg:float-right lg:clear-right lg:-mr-[272px] lg:ml-8 lg:w-[240px] lg:pt-3">
                    {notes.map((m) => (
                      <div
                        key={m.id}
                        className={`rise rounded-2xl border p-3 text-[13.5px] ${focus === m.id ? 'border-gold shadow-[0_14px_28px_-18px_rgb(176_122_34/0.8)]' : 'border-line-2'}`}
                        style={{
                          borderLeft: `4px solid ${COLORS.find((c) => c.id === m.color)?.css}`,
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="line-clamp-2 text-ink-3">
                            “{block.text.slice(m.from, m.to)}”
                          </span>
                          <button
                            type="button"
                            aria-label="Xóa ghi chú"
                            onClick={() => save(marks.filter((x) => x.id !== m.id))}
                            className="shrink-0 rounded-full p-1 text-ink-3 hover:text-no"
                          >
                            <Cross />
                          </button>
                        </div>
                        <textarea
                          value={m.note}
                          autoFocus={fresh === m.id}
                          rows={2}
                          aria-label="Ghi chú"
                          onFocus={() => setFocus(m.id)}
                          onChange={(e) =>
                            save(
                              marks.map((x) =>
                                x.id === m.id ? { ...x, note: e.target.value } : x,
                              ),
                            )
                          }
                          className="mt-1 field-sizing-content min-h-12 w-full resize-none bg-transparent leading-relaxed outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}
                <div className="lg:border-r lg:border-no/15 lg:pr-8">
                  <p
                    data-b={b}
                    onClick={(e) => {
                      const id = (e.target as HTMLElement).dataset.mark;
                      setFocus(id ?? null);
                    }}
                    className={
                      block.heading
                        ? 'pt-7 pb-1 text-[19px] leading-snug font-normal'
                        : 'py-2.5 text-[16.5px] leading-[1.95] sm:text-[17px]'
                    }
                  >
                    {paint(block, own, focus)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </article>

      {pick && (
        <div
          role="toolbar"
          aria-label="Tô và ghi chú"
          onPointerDown={(e) => e.preventDefault()}
          className="fixed z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-line-2 bg-paper p-1.5 shadow-xl"
          style={{ left: pick.x, top: pick.y }}
        >
          {COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-label={`Tô ${c.name.toLowerCase()}`}
              onClick={() => add(c.id, false)}
              className="size-8 rounded-full border border-black/10"
              style={{ backgroundColor: c.css }}
            />
          ))}
          <button
            type="button"
            onClick={() => add('vang', true)}
            className="h-8 rounded-full bg-bronze px-3 text-[13px] text-white"
          >
            Ghi chú
          </button>
          <button
            type="button"
            aria-label="Bỏ tô"
            onClick={erase}
            className="grid size-8 place-items-center rounded-full text-ink-2 hover:text-no"
          >
            <Cross />
          </button>
        </div>
      )}
    </div>
  );
}
