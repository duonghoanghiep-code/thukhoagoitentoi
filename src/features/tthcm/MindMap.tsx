import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Reciter } from '@/features/bas/essay/Reciter';
import { getRecite } from '@/features/bas/essay/recite';
import { Segmented } from '@/features/bas/ui';
import { mindMap, outlineDoc, type Block, type Node } from './lessons';

/** Một màu hổ phách, đậm nhạt theo tầng. */
const LEVELS = [
  'lg:w-48 rounded-[22px] border-[#d29d3c] bg-linear-to-br from-[#f0ca76] to-[#dfad4c] p-4 text-[#3b2806] text-[17px]',
  'lg:w-64 rounded-[18px] border-[#e5c478] bg-[#f7e3ae] p-3.5 text-[#3b2a0c] text-[14.5px]',
  'lg:w-[22rem] rounded-2xl border-[#ecd9a8] bg-[#fdf6e3] p-3.5 text-[#453617] text-[14px]',
];
const LINE = '#d6a84e';

type Edge = { d: string };

/** Chữ của một đoạn, giữ phần in nghiêng. */
function Rich({ block }: { block: Block }) {
  const at = [0, ...block.italic.flat(), block.text.length];
  return at
    .slice(0, -1)
    .map((from, i) =>
      i % 2 ? (
        <em key={i}>{block.text.slice(from, at[i + 1])}</em>
      ) : (
        <span key={i}>{block.text.slice(from, at[i + 1])}</span>
      ),
    );
}

/** Mọi id của ô còn mở rộng được. */
function openable(node: Node, id: string): string[] {
  const kids = node.children ?? [];
  if (!kids.length && !node.rest) return [];
  return [id, ...kids.flatMap((c, i) => openable(c, id ? `${id}.${i}` : `${i}`))];
}

function Branch({
  node,
  id,
  open,
  onToggle,
  shown,
}: {
  node: Node;
  id: string;
  open: ReadonlySet<string>;
  onToggle: (id: string) => void;
  /** Khi đang gõ dàn: ô nào đã hiện chữ. `null` là hiện hết. */
  shown: ReadonlySet<string> | null;
}) {
  const depth = id ? id.split('.').length : 0;
  const expanded = open.has(id);
  const kids = node.children ?? [];
  const more = kids.length > 0 || node.rest !== undefined;
  const hidden = shown !== null && depth > 0 && !shown.has(id);
  return (
    <div className="flex w-full flex-col gap-3 lg:w-auto lg:flex-row lg:items-center lg:gap-10">
      <button
        type="button"
        data-id={id}
        aria-expanded={more ? expanded : undefined}
        onClick={() => more && onToggle(id)}
        className={`relative w-full shrink-0 border text-left shadow-[0_16px_30px_-24px_rgb(150_101_26/0.9)] transition hover:-translate-y-0.5 hover:border-gold ${LEVELS[depth]}`}
      >
        <span className="flex items-center justify-between gap-3">
          <span className={`text-[12px] ${depth ? 'text-[#96651a]' : 'text-[#5c3f0b]'}`}>
            {node.tag}
          </span>
          {more && (
            <span aria-hidden className="text-[16px] leading-none text-[#96651a]">
              {expanded ? '−' : '+'}
            </span>
          )}
        </span>
        <span
          className={`mt-1 block space-y-1.5 leading-relaxed transition duration-300 ${hidden ? 'blur-[5px] select-none' : ''}`}
          aria-hidden={hidden}
        >
          {node.text.map((b) => (
            <span key={b.text} className={`block ${b.heading ? 'font-normal' : ''}`}>
              <Rich block={b} />
            </span>
          ))}
          {node.rest && expanded && !hidden && (
            <span className="rise block border-t border-[#e8d29c] pt-2">
              <Rich block={node.rest} />
            </span>
          )}
        </span>
      </button>
      {expanded && kids.length > 0 && (
        <div className="rise flex flex-col items-start gap-3 pl-6 lg:pl-0">
          {kids.map((c, i) => (
            <Branch
              key={c.tag}
              node={c}
              id={id ? `${id}.${i}` : `${i}`}
              open={open}
              onToggle={onToggle}
              shown={shown}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function MindMap({ code }: { code: string }) {
  const root = useMemo(() => mindMap(code)!, [code]);
  const typing = useMemo(() => outlineDoc(code), [code]);
  const all = useMemo(() => openable(root, ''), [root]);
  const [view, setView] = useState<'xem' | 'go'>('xem');
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [pos, setPos] = useState<number[]>(() => (typing ? getRecite(typing.doc).pos : []));
  const [edges, setEdges] = useState<Edge[]>([]);
  const canvas = useRef<HTMLDivElement>(null);
  const onProgress = useCallback((p: number[]) => setPos(p), []);

  const go = view === 'go';
  // lúc gõ dàn thì mở tới tầng luận cứ, còn chữ hiện dần theo phần đã gõ
  const branches = useMemo(
    () => new Set(['', ...root.children!.flatMap((c, i) => (c.children ? [`${i}`] : []))]),
    [root],
  );
  const visible = go ? branches : open;
  const shown = useMemo(
    () =>
      go && typing ? new Set(typing.marks.filter((m) => pos[m.p] >= m.end).map((m) => m.id)) : null,
    [go, typing, pos],
  );

  const toggle = (id: string) => {
    if (go) return;
    const next = new Set(open);
    if (next.delete(id)) {
      for (const x of next) if (id === '' || x.startsWith(`${id}.`)) next.delete(x);
    } else next.add(id);
    setOpen(next);
  };

  useLayoutEffect(() => {
    const box = canvas.current;
    if (!box) return;
    const draw = () => {
      const base = box.getBoundingClientRect();
      const nodes = new Map<string, HTMLElement>();
      box.querySelectorAll<HTMLElement>('[data-id]').forEach((el) => nodes.set(el.dataset.id!, el));
      const next: Edge[] = [];
      nodes.forEach((el, id) => {
        if (!id) return;
        const parent = nodes.get(id.split('.').slice(0, -1).join('.'));
        if (!parent) return;
        const a = parent.getBoundingClientRect();
        const b = el.getBoundingClientRect();
        // điện thoại: cây đổ dọc, đường nối đi xuống rồi rẽ ngang
        if (b.left < a.right) {
          const x = a.left + 12 - base.left;
          const y = b.top + Math.min(b.height / 2, 24) - base.top;
          next.push({
            d: `M${x} ${a.bottom - base.top}V${y - 10}Q${x} ${y} ${x + 10} ${y}H${b.left - base.left}`,
          });
          return;
        }
        const x1 = a.right - base.left;
        const y1 = a.top + a.height / 2 - base.top;
        const x2 = b.left - base.left;
        const y2 = b.top + b.height / 2 - base.top;
        const m = (x1 + x2) / 2;
        next.push({ d: `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}` });
      });
      setEdges(next);
    };
    // đo lại khi ô đổi cỡ (mở luận cứ, chữ tải xong, hết hiệu ứng trượt)
    const watch = new ResizeObserver(draw);
    watch.observe(box);
    draw();
    box.addEventListener('animationend', draw);
    return () => {
      watch.disconnect();
      box.removeEventListener('animationend', draw);
    };
  }, [visible, shown]);

  return (
    <div className="pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          small
          label="Cách học dàn"
          value={view}
          onChange={setView}
          options={[
            { value: 'xem', label: 'Sơ đồ' },
            { value: 'go', label: 'Gõ dàn' },
          ]}
        />
        {!go && (
          <button
            type="button"
            onClick={() => setOpen(open.size === all.length ? new Set() : new Set(all))}
            className="rounded-full px-3 py-1.5 text-[14px] font-normal text-ink-2 hover:bg-gold-soft/60 hover:text-bronze"
          >
            {open.size === all.length ? 'Đóng hết' : 'Mở hết'}
          </button>
        )}
      </div>

      {go && typing && <Reciter essay={typing.doc} paper={false} onProgress={onProgress} />}

      <div className="-mx-5 mt-6 overflow-x-auto px-5 pb-6 sm:-mx-10 sm:px-10">
        <div ref={canvas} className="relative mx-auto py-2 lg:w-max">
          <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden>
            {edges.map((e) => (
              <path key={e.d} d={e.d} fill="none" stroke={LINE} strokeWidth="1.5" />
            ))}
          </svg>
          <Branch node={root} id="" open={visible} onToggle={toggle} shown={shown} />
        </div>
      </div>
    </div>
  );
}
