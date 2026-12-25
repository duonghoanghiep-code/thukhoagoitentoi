import { useEffect, useMemo, useState } from 'react';
import { read, write } from '@/features/bas/store';
import { compare } from './compare';

export type Session = {
  start: number;
  answers: string[];
  done?: boolean;
  /** Điểm tự chấm theo câu. */
  marks?: (number | undefined)[];
};

/** Một lượt viết có đếm ngược, lưu lại nên tải lại trang không mất. */
export function useSession(key: string, minutes: number) {
  const [s, setS] = useState(() => read<Session | null>(key, null));
  const [now, setNow] = useState(Date.now);
  const save = (next: Session | null) => {
    setS(next);
    write(key, next);
  };
  const left = s ? Math.max(0, Math.ceil((s.start + minutes * 60_000 - now) / 1000)) : minutes * 60;
  const running = !!s && !s.done;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [running]);

  // hết giờ thì tự nộp
  if (s && !s.done && left === 0) save({ ...s, done: true });

  return {
    s,
    left,
    begin: () => {
      setNow(Date.now());
      save({ start: Date.now(), answers: [] });
      window.scrollTo({ top: 0 });
    },
    answer: (i: number, v: string) => {
      if (!s) return;
      const answers = [...s.answers];
      answers[i] = v;
      save({ ...s, answers });
    },
    mark: (i: number, v: number) => {
      if (!s) return;
      const marks = [...(s.marks ?? [])];
      marks[i] = v;
      save({ ...s, marks });
    },
    submit: () => s && save({ ...s, done: true }),
    reset: () => save(null),
  };
}

export const clock = (sec: number) =>
  `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

export function TimerBar({
  left,
  onSubmit,
  lead,
}: {
  left: number;
  onSubmit: () => void;
  lead?: React.ReactNode;
}) {
  return (
    <div className="sticky top-14 z-20 -mx-2 flex items-center justify-between bg-paper px-2 py-3">
      <span className="flex items-center gap-3">
        {lead}
        <span
          role="timer"
          className={`text-[34px] leading-none tabular-nums ${left <= 300 ? 'text-no' : 'text-bronze'}`}
        >
          {clock(left)}
        </span>
      </span>
      <button
        type="button"
        onClick={onSubmit}
        className="lift rounded-full bg-bronze px-6 py-2.5 text-[15px] text-white"
      >
        Nộp bài
      </button>
    </div>
  );
}

export function Editor({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <textarea
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      spellCheck={false}
      className="block field-sizing-content min-h-72 w-full resize-y rounded-[22px] border border-line-2 bg-white px-5 py-5 text-[17px] leading-[1.9] transition-colors outline-none focus:border-gold sm:px-8"
    />
  );
}

/** Bài mẫu đã đối chiếu với bài viết: chỗ thiếu tô vàng, chữ thừa hoặc sai gạch đỏ. */
export function Result({ sample, text }: { sample: string; text: string }) {
  const r = useMemo(() => compare(sample, text), [sample, text]);
  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
        <p className="leading-none tracking-[-0.03em] text-bronze">
          <span className="text-[60px]">{Math.round(r.ratio * 100)}</span>
          <span className="text-[24px]">%</span>
        </p>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-[14px]">
          <span className="rounded bg-[#f8e39b] px-1.5">Thiếu {r.miss}</span>
          <span className="text-no line-through">Thừa {r.extra}</span>
          <span className="rounded bg-no-soft px-1.5 text-no">Sai {r.wrong}</span>
        </p>
      </div>
      <div className="mt-4 rounded-[22px] border border-line-2 bg-white px-5 py-6 text-[16.5px] leading-[2] sm:px-8">
        {r.ops.map((o, i) => (
          <span key={i}>
            {o.br && i > 0 && <span className="block h-3" />}
            <span
              className={
                o.kind === 'miss'
                  ? 'bg-[#f8e39b]'
                  : o.kind === 'extra'
                    ? 'text-no line-through'
                    : ''
              }
            >
              {o.word}
            </span>{' '}
          </span>
        ))}
      </div>
    </div>
  );
}
