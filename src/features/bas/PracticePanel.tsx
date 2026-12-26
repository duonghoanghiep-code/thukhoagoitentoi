import { useMemo, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { Arrow } from '@/components/Lines';
import type { Question } from './bank';
import { useCourse } from './course';
import { Button, Seal, Segmented } from './ui';

const cellKey = (ch: number, s: number) => `${ch}-${s}`;
const COUNTS = [10, 20, 50, 0];

function Bar({ right, wrong }: { right: number; wrong: number }) {
  return (
    <span className="mt-2.5 flex h-[3px] w-full overflow-hidden rounded-full bg-ink/10" aria-hidden>
      <span className="bg-ok" style={{ width: `${right * 100}%` }} />
      <span className="bg-no/60" style={{ width: `${wrong * 100}%` }} />
    </span>
  );
}

export function PracticePanel() {
  const go = useNavigate();
  const {
    chapters,
    questions,
    sections,
    path,
    getPractice,
    getProgress,
    savePractice,
    newPractice,
  } = useCourse();
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [count, setCount] = useState(20);
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [onlyGv, setOnlyGv] = useState(false);
  /** Ô, hàng hoặc cột đang được trỏ tới. */
  const [at, setAt] = useState<{ ch?: number; s?: number }>({});
  const [progress] = useState(getProgress);
  const [saved] = useState(getPractice);

  const cells = useMemo(() => {
    const map = new Map<string, { total: number; right: number; wrong: number }>();
    for (const q of questions) {
      const k = cellKey(q.ch, q.s);
      const c = map.get(k) ?? { total: 0, right: 0, wrong: 0 };
      c.total++;
      const p = progress[q.id];
      if (p === 1) c.right++;
      else if (p !== undefined) c.wrong++;
      map.set(k, c);
    }
    return map;
  }, [progress, questions]);

  const mix = picked.size === 0;
  const isWrong = (q: Question) => progress[q.id] !== undefined && progress[q.id] < 1;
  const inCells = questions.filter((q) => mix || picked.has(cellKey(q.ch, q.s)));
  const gvCount = inCells.filter((q) => q.gv).length;
  const useGv = onlyGv && gvCount > 0;
  const inScope = useGv ? inCells.filter((q) => q.gv) : inCells;
  const wrongCount = inScope.filter(isWrong).length;
  const useWrong = onlyWrong && wrongCount > 0;
  const pool = useWrong ? inScope.filter(isWrong) : inScope;
  const size = count === 0 ? pool.length : Math.min(count, pool.length);

  const toggle = (keys: string[]) => {
    const next = new Set(picked);
    const all = keys.every((k) => next.has(k));
    keys.forEach((k) => (all ? next.delete(k) : next.add(k)));
    setPicked(next);
  };
  const row = (ch: number) => sections.map((s) => cellKey(ch, s.n));
  const col = (s: number) => chapters.map((c) => cellKey(c.n, s));
  const full = (keys: string[]) => keys.every((k) => picked.has(k));

  /** Trỏ vào tên chương hoặc tên dạng câu thì cả hàng, cả cột sáng lên. */
  const lit = (ch: number, s: number) =>
    (at.ch === ch && at.s === undefined) || (at.s === s && at.ch === undefined);

  const start = () => {
    savePractice(newPractice(pool, size));
    go(`${path}/luyen-tap`);
  };

  const head = 'rounded-xl py-2 text-ink-2 transition-colors aria-pressed:text-bronze';

  return (
    <div>
      <div
        onPointerLeave={() => setAt({})}
        style={{ '--n': sections.length } as CSSProperties}
        className="grid grid-cols-[repeat(var(--n),minmax(0,1fr))] gap-2 md:grid-cols-[minmax(0,1.7fr)_repeat(var(--n),minmax(0,1fr))] md:gap-3"
      >
        <button
          type="button"
          aria-pressed={mix}
          onPointerEnter={() => setAt({})}
          onClick={() => setPicked(new Set())}
          className="col-span-full flex h-12 items-center justify-between rounded-2xl border border-line-2 bg-white px-5 text-[16px] font-normal lift aria-pressed:border-gold aria-pressed:bg-gold-soft md:col-span-1"
        >
          Mix <span className="text-[14px] font-light text-ink-2">{questions.length}</span>
        </button>
        {sections.map((s) => (
          <button
            key={s.n}
            type="button"
            aria-pressed={full(col(s.n))}
            aria-label={s.name}
            onPointerEnter={() => setAt({ s: s.n })}
            onClick={() => toggle(col(s.n))}
            className={`${head} ${at.s === s.n ? 'text-bronze!' : ''} text-center text-[13px] sm:text-[14px]`}
          >
            <span className="sm:hidden">{s.glyph}</span>
            <span className="hidden sm:inline">{s.name}</span>
          </button>
        ))}

        {chapters.map((c) => (
          <div key={c.n} className="contents">
            <button
              type="button"
              aria-pressed={full(row(c.n))}
              onPointerEnter={() => setAt({ ch: c.n })}
              onClick={() => toggle(row(c.n))}
              className={`${head} ${at.ch === c.n ? 'text-bronze!' : ''} col-span-full mt-3 flex items-baseline gap-3 text-left md:col-span-1 md:mt-0 md:items-center md:px-2`}
            >
              <span className="text-[26px] leading-none md:w-8 md:text-[34px]">{c.n}</span>
              <span className="text-[15px] leading-snug">{c.title}</span>
            </button>
            {sections.map((s) => {
              const k = cellKey(c.n, s.n);
              const v = cells.get(k)!;
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={picked.has(k)}
                  aria-label={`Chapter ${c.n}, ${s.name}, ${v.total}`}
                  onPointerEnter={() => setAt({ ch: c.n, s: s.n })}
                  onClick={() => toggle([k])}
                  className={`lift rounded-2xl border border-line-2 bg-white px-3 py-3.5 text-left aria-pressed:border-gold aria-pressed:bg-gold-soft sm:px-4 ${lit(c.n, s.n) ? 'lit' : ''}`}
                >
                  <span className="text-[20px] leading-none">{v.total}</span>
                  <Bar right={v.right / v.total} wrong={v.wrong / v.total} />
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Segmented
          label="Số câu"
          value={count}
          onChange={setCount}
          options={COUNTS.map((n) => ({ value: n, label: n === 0 ? 'Tất cả' : n }))}
        />
        {gvCount > 0 && (
          <button
            type="button"
            aria-pressed={useGv}
            onClick={() => setOnlyGv(!useGv)}
            className="flex h-12 items-center gap-3 rounded-full border border-line-2 bg-white/60 px-5 text-[14px] font-normal text-ink-2 lift hover:text-ink aria-pressed:border-gold aria-pressed:bg-gold-soft aria-pressed:text-ink"
          >
            <Seal className="text-[15px]" />
            Giáo viên {gvCount}
          </button>
        )}
        {wrongCount > 0 && (
          <button
            type="button"
            aria-pressed={useWrong}
            onClick={() => setOnlyWrong(!useWrong)}
            className="h-12 rounded-full border border-line-2 bg-white/60 px-5 text-[14px] font-normal text-ink-2 lift hover:text-ink aria-pressed:border-no aria-pressed:bg-no-soft aria-pressed:text-no"
          >
            Câu sai {wrongCount}
          </button>
        )}
        <div className="ml-auto flex w-full gap-3 sm:w-auto">
          {saved && !saved.done && (
            <Button tone="line" className="flex-1" onClick={() => go(`${path}/luyen-tap`)}>
              Tiếp tục {Object.keys(saved.shown).length}/{saved.ids.length}
            </Button>
          )}
          <Button className="flex-1" onClick={start}>
            Bắt đầu <Arrow />
          </Button>
        </div>
      </div>
    </div>
  );
}
