import { useState, useSyncExternalStore } from 'react';
import { read, write } from './store';

/*
 * Chuỗi câu đúng liên tiếp khi luyện tập, nối qua các lượt. Sai thì về 0, đúng một nửa thì giữ nguyên.
 * Giữ lại kết quả từng câu gần đây để khi tự chấm lại (Tính đúng) thì chuỗi được tính lại đúng chỗ đó.
 */
type State = {
  /** Chuỗi và kỷ lục tính đến trước `log`. */
  run: number;
  best: number;
  log: [id: string, score: number][];
};
const KEEP = 100;

const add = (s: { run: number; best: number }, score: number) => {
  const run = score === 1 ? s.run + 1 : score > 0 ? s.run : 0;
  return { run, best: Math.max(s.best, run) };
};
const total = (s: State) =>
  s.log.reduce((t, [, score]) => add(t, score), { run: s.run, best: s.best });

export type StreakStore = ReturnType<typeof makeStreak>;

export function makeStreak(key: string) {
  let state = read<State>(key, { run: 0, best: 0, log: [] });
  let now = total(state);
  const listeners = new Set<() => void>();
  const save = (log: State['log']) => {
    let { run, best } = state;
    while (log.length > KEEP) ({ run, best } = add({ run, best }, log.shift()![1]));
    state = { run, best, log };
    now = total(state);
    write(key, state);
    listeners.forEach((f) => f());
  };
  return {
    subscribe: (f: () => void) => {
      listeners.add(f);
      return () => void listeners.delete(f);
    },
    get: () => now,
    record: (id: string, score: number) => save([...state.log, [id, score]]),
    regrade: (id: string, score: number) => {
      const i = state.log.map(([x]) => x).lastIndexOf(id);
      if (i >= 0) save(state.log.map((x, k) => (k === i ? [id, score] : x)));
    },
  };
}

const FLAME =
  'M12 3.2c.5 3-1 4.5-2.4 6.2C8.2 11 7 12.6 7 14.8a5 5 0 0 0 10 0c0-1.9-.8-3.4-1.7-4.6-.3 1.2-.9 1.9-1.7 2.3.5-3.3-.1-6.9-1.6-9.3Z';
const R = 17;
const C = 2 * Math.PI * R;

/** Ngọn lửa là chuỗi đang có, vòng quanh nó khép dần tới kỷ lục, vương miện là kỷ lục. */
export function Streak({ store, className = '' }: { store: StreakStore; className?: string }) {
  const { run, best } = useSyncExternalStore(store.subscribe, store.get);
  // chỉ chuyển động khi chuỗi đổi, không phải lúc vừa mở trang
  const [first] = useState(run);
  const [moved, setMoved] = useState(false);
  if (!moved && run !== first) setMoved(true);
  const lit = run > 0;
  const top = lit && run === best;

  return (
    <div
      role="status"
      aria-label={`Chuỗi đúng ${run}, cao nhất ${best}`}
      className={`flex items-center gap-2 tabular-nums ${className}`}
    >
      <span className="relative grid size-9 shrink-0 place-items-center" aria-hidden>
        {moved && lit && run % 5 === 0 && <span key={run} className="halo" />}
        <svg viewBox="0 0 38 38" className="absolute inset-0 -rotate-90">
          <circle cx="19" cy="19" r={R} fill="none" strokeWidth="1.5" className="stroke-line" />
          <circle
            cx="19"
            cy="19"
            r={R}
            fill="none"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="stroke-gold transition-[stroke-dashoffset,opacity] duration-700 ease-out"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - (best ? run / best : 0))}
            opacity={lit ? 1 : 0}
          />
        </svg>
        <svg
          key={run}
          viewBox="0 0 24 24"
          width="21"
          height="21"
          className={moved ? (lit ? 'flare' : 'snuff') : ''}
        >
          <path
            d={FLAME}
            strokeWidth="1.3"
            strokeLinejoin="round"
            className={
              lit
                ? top
                  ? 'fill-gold stroke-gold'
                  : 'fill-gold-soft stroke-gold'
                : 'fill-transparent stroke-ink-3'
            }
          />
        </svg>
      </span>
      <span aria-hidden className="min-w-[1ch] overflow-hidden text-[20px] leading-7">
        <span
          key={run}
          className={`block ${moved ? (lit ? 'tick-up' : 'tick-down') : ''} ${lit ? 'text-ink' : 'text-ink-3'}`}
        >
          {run}
        </span>
      </span>
      {best > 0 && (
        <span
          aria-hidden
          className={`ml-0.5 flex items-center gap-1 text-[13px] transition-colors duration-500 ${top ? 'text-bronze' : 'text-ink-3'}`}
        >
          <svg
            viewBox="0 0 16 16"
            width="14"
            height="14"
            className={`transition-[fill] duration-500 ${top ? 'fill-gold' : 'fill-transparent'}`}
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          >
            <path d="m2.5 5 2.8 2.6L8 3.2l2.7 4.4L13.5 5l-1.2 7.3H3.7Z" />
          </svg>
          {best}
        </span>
      )}
    </div>
  );
}
