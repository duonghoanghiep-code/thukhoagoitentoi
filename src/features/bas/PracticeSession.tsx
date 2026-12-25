import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Arrow } from '@/components/Lines';
import { useCourse, type Practice } from './course';
import { answerOf, ignored } from './keys';
import { QuestionView } from './QuestionView';
import { SoundToggle } from './sound';
import { Streak } from './streak';
import { Button, Cross, num } from './ui';

export function PracticeSession() {
  const { path, getPractice, savePractice } = useCourse();
  const [p, setP] = useState(getPractice);
  if (!p) return <Navigate to={path} replace />;
  const update = (next: Practice) => {
    setP(next);
    savePractice(next);
  };
  return p.done ? <Summary p={p} update={update} /> : <Runner p={p} update={update} />;
}

type Props = { p: Practice; update: (p: Practice) => void };

function Runner({ p, update }: Props) {
  const { byId, chapters, path, scoreOf, saveProgress, streak } = useCourse();
  const next = useRef<HTMLButtonElement>(null);
  const id = p.ids[p.i];
  const q = byId.get(id)!;
  const value = p.answers[id] ?? '';
  const shown = !!p.shown[id];
  const last = p.i === p.ids.length - 1;
  const chapter = chapters.find((c) => c.n === q.ch)!;

  const reveal = useCallback(
    (v: string) => {
      const n: Practice = {
        ...p,
        answers: { ...p.answers, [id]: v },
        shown: { ...p.shown, [id]: true },
      };
      update(n);
      saveProgress({ [id]: scoreOf(n, id) });
      streak.record(id, scoreOf(n, id));
    },
    [p, id, update, scoreOf, saveProgress, streak],
  );
  const move = useCallback(
    (d: 1 | -1) => {
      const i = p.i + d;
      if (i < 0) return;
      update(i >= p.ids.length ? { ...p, done: true } : { ...p, i });
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [p, update],
  );

  useEffect(() => {
    if (!shown) return;
    next.current?.focus({ preventScroll: true });
    document.querySelector('[data-note]')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [shown, id]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (ignored(e)) return;
      if (e.key === 'ArrowLeft') return move(-1);
      if (e.key === 'ArrowRight') return move(1);
      if (shown) return;
      const v = answerOf(q, e.code);
      if (v !== undefined) reveal(v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [q, shown, move, reveal]);

  const typed = q.s === 3 || q.s === 4 || q.s === 6;

  return (
    <div className="mx-auto -mt-7 max-w-3xl sm:-mt-14">
      {/* ghim dưới menu: trả lời xong trang cuộn xuống phần giải thích mà vẫn thấy chuỗi đổi */}
      <div className="sticky top-16 z-10 -mx-5 flex items-center gap-4 bg-paper px-5 py-2 sm:-mx-3 sm:px-3">
        <Link
          to={path}
          aria-label="Thoát"
          className="-ml-2 grid size-10 place-items-center rounded-full text-ink-2 transition-colors hover:bg-gold-soft hover:text-bronze"
        >
          <Cross />
        </Link>
        <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-line">
          <span
            className="block h-full rounded-full bg-gold transition-[width] duration-500"
            style={{ width: `${((p.i + (shown ? 1 : 0)) / p.ids.length) * 100}%` }}
          />
        </span>
        <span className="text-[14px] text-ink-2 tabular-nums">
          {p.i + 1}/{p.ids.length}
        </span>
        <Streak store={streak} />
        {typed && !shown && <SoundToggle />}
      </div>

      <div key={id} className="rise min-h-[46dvh] pt-10 pb-10 sm:pt-14">
        <p className="mb-4 text-[14px] text-bronze">
          {chapter.n}. {chapter.title}
        </p>
        <QuestionView
          q={q}
          value={value}
          shown={shown}
          mark={p.marks[id]}
          autoFocus
          onChange={(v) =>
            typed ? update({ ...p, answers: { ...p.answers, [id]: v } }) : reveal(v)
          }
          onSubmit={() => reveal(value)}
          onMark={(m) => {
            const marks = { ...p.marks };
            if (m === undefined) delete marks[id];
            else marks[id] = m;
            const n = { ...p, marks };
            update(n);
            saveProgress({ [id]: scoreOf(n, id) });
            streak.regrade(id, scoreOf(n, id));
          }}
        />
      </div>

      <div className="sticky bottom-0 -mx-5 flex items-center justify-between bg-paper px-5 py-4 sm:mx-0 sm:px-0">
        <button
          type="button"
          aria-label="Câu trước"
          disabled={p.i === 0}
          onClick={() => move(-1)}
          className="grid size-12 place-items-center rounded-full border border-line-2 text-ink-2 lift hover:text-ink disabled:opacity-0"
        >
          <Arrow dir="left" />
        </button>
        <span className="flex gap-3">
          {!shown && (
            <Button tone="line" onClick={() => move(1)}>
              Bỏ qua
            </Button>
          )}
          {!shown && typed && (
            <Button onClick={() => reveal(value)}>{value.trim() ? 'Kiểm tra' : 'Đáp án'}</Button>
          )}
          {shown && (
            <Button ref={next} onClick={() => move(1)}>
              {last ? 'Kết quả' : 'Câu tiếp'} <Arrow />
            </Button>
          )}
        </span>
      </div>
    </div>
  );
}

function Summary({ p, update }: Props) {
  const { byId, chapters, path, scoreOf, saveProgress, newPractice, streak } = useCourse();
  const go = useNavigate();
  const ids = p.ids.filter((id) => p.shown[id]);
  const total = ids.reduce((t, id) => t + scoreOf(p, id), 0);
  const wrong = ids.filter((id) => scoreOf(p, id) < 1);
  const groups = chapters
    .map((c) => {
      const own = ids.filter((id) => byId.get(id)!.ch === c.n);
      return { c, n: own.length, got: own.reduce((t, id) => t + scoreOf(p, id), 0) };
    })
    .filter((g) => g.n > 0);

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-center text-[88px] leading-none tracking-[-0.03em] sm:text-[120px]">
        <span className="text-bronze">{num(total)}</span>
        <span className="text-[0.4em] text-ink-3">/{ids.length}</span>
      </p>
      <Streak store={streak} className="mt-8 justify-center" />

      <ul className="mx-auto mt-12 max-w-xl space-y-4">
        {groups.map(({ c, n, got }) => (
          <li key={c.n} className="flex items-center gap-4 text-[15px]">
            <span className="w-4">{c.n}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
              <span
                className="block h-full rounded-full bg-gold"
                style={{ width: `${(got / n) * 100}%` }}
              />
            </span>
            <span className="w-14 text-right text-ink-2 tabular-nums">
              {num(got)}/{n}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-12 flex flex-wrap justify-center gap-3">
        <Button tone="line" onClick={() => go(path)}>
          Xong
        </Button>
        {wrong.length > 0 && (
          <Button
            onClick={() => {
              update(
                newPractice(
                  wrong.map((id) => byId.get(id)!),
                  wrong.length,
                ),
              );
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
          >
            Làm lại câu sai {wrong.length}
          </Button>
        )}
      </div>

      {wrong.length > 0 && (
        <ol className="mt-16 border-t border-line">
          {wrong.map((id) => {
            const q = byId.get(id)!;
            return (
              <li key={id} className="border-b border-line py-9">
                <p className="mb-3 text-[13px] text-bronze">
                  {q.ch}. {chapters.find((c) => c.n === q.ch)!.title}
                </p>
                <QuestionView
                  compact
                  shown
                  q={q}
                  value={p.answers[id] ?? ''}
                  mark={p.marks[id]}
                  onChange={() => {}}
                  onMark={(m) => {
                    const marks = { ...p.marks };
                    if (m === undefined) delete marks[id];
                    else marks[id] = m;
                    const n = { ...p, marks };
                    update(n);
                    saveProgress({ [id]: scoreOf(n, id) });
                    streak.regrade(id, scoreOf(n, id));
                  }}
                />
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
