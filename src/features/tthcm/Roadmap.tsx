import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { getRecite, totalWords, typedWords } from '@/features/bas/essay/recite';
import { chapters, essayDoc, lesson, type Chapter, type Item } from './lessons';

const query = '(min-width: 640px)';
const useWide = () =>
  useSyncExternalStore(
    (f) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', f);
      return () => m.removeEventListener('change', f);
    },
    () => window.matchMedia(query).matches,
  );

const ROW = 118;

/** Phần trăm đã thuộc của một mã. */
function learnt(code: string) {
  const blocks = lesson(code);
  if (!blocks) return 0;
  const doc = essayDoc(code, blocks);
  return Math.floor((typedWords(getRecite(doc)) / totalWords(doc)) * 100);
}

function Level({ item }: { item: Item }) {
  const [pct] = useState(() => learnt(item.code));
  const ready = lesson(item.code) !== null;
  return (
    <Link
      to={`/tthcm/${item.code}`}
      title={item.title}
      aria-label={`${item.code} ${item.title}${item.asked ? ', đã từng ra thi' : ''}`}
      className="group flex flex-col items-center gap-2 text-center"
    >
      <span
        className={`relative grid size-14 place-items-center rounded-full border text-[16px] transition duration-300 group-hover:-translate-y-1 group-hover:border-gold ${ready ? 'border-gold bg-gold-soft font-normal text-ink shadow-[0_14px_28px_-14px_rgb(176_122_34/0.8)]' : 'border-line-2 bg-paper text-ink-3 group-hover:text-bronze'}`}
      >
        {item.code}
        {item.asked && (
          <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-bronze ring-2 ring-paper" />
        )}
        {pct > 0 && (
          <svg viewBox="0 0 64 64" className="absolute -inset-1.5 -rotate-90" aria-hidden>
            <circle
              cx="32"
              cy="32"
              r="30"
              fill="none"
              strokeWidth="2"
              className="stroke-ok"
              strokeDasharray={`${(pct / 100) * 188.5} 188.5`}
            />
          </svg>
        )}
      </span>
      <span
        className={`max-w-[9.5em] text-[12.5px] leading-tight ${ready ? 'text-ink' : 'text-ink-2'}`}
      >
        {item.short}
      </span>
    </Link>
  );
}

/** Một chương là một đoạn đường uốn chữ S. */
function Track({ chapter, cols }: { chapter: Chapter; cols: number }) {
  const at = chapter.items.map((_, i) => {
    const row = Math.floor(i / cols);
    const col = row % 2 ? cols - 1 - (i % cols) : i % cols;
    return { row, col, x: ((col + 0.5) / cols) * 100, y: row * ROW + 28 };
  });
  const height = (at[at.length - 1].row + 1) * ROW;
  const path = at
    .map((p, i) => {
      if (!i) return `M ${p.x} ${p.y}`;
      const q = at[i - 1];
      if (p.row === q.row) return `L ${p.x} ${p.y}`;
      const bulge = q.x + (q.col === 0 ? -1 : 1) * (38 / cols);
      return `C ${bulge} ${q.y} ${bulge} ${p.y} ${p.x} ${p.y}`;
    })
    .join(' ');
  return (
    <div className="relative" style={{ height }}>
      <svg
        viewBox={`0 0 100 ${height}`}
        preserveAspectRatio="none"
        className="absolute inset-0 size-full text-line-2"
        aria-hidden
      >
        <path
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="3 6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {chapter.items.map((item, i) => (
        <div
          key={item.code}
          className="absolute -translate-x-1/2"
          style={{ left: `${at[i].x}%`, top: at[i].row * ROW }}
        >
          <Level item={item} />
        </div>
      ))}
    </div>
  );
}

export function Roadmap() {
  const cols = useWide() ? 5 : 3;
  return (
    <div>
      <ol>
        {chapters.map((c) => (
          <li
            key={c.n}
            className="grid gap-x-8 gap-y-5 border-b border-line py-9 last:border-0 lg:grid-cols-[190px_1fr]"
          >
            <h2 className="flex items-baseline gap-4 lg:block">
              <span className="block text-[44px] leading-none tracking-[-0.03em] text-bronze">
                {c.n}
              </span>
              <span className="block text-[15px] leading-snug text-ink-2 lg:mt-3">{c.title}</span>
            </h2>
            <Track chapter={c} cols={cols} />
          </li>
        ))}
      </ol>
    </div>
  );
}
