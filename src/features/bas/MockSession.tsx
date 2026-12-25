import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { byId, sections, TOTAL_POINTS } from './bank';
import { newMock } from './build';
import { mockPoints, scoreOf } from './points';
import { QuestionView } from './QuestionView';
import { SoundToggle } from './sound';
import { getMocks, saveMock, saveProgress, type Mock } from './store';
import { Button, clock, Cross, num } from './ui';

export function MockSession() {
  const { id } = useParams();
  const [found] = useState(() => getMocks().find((m) => m.id === id));
  return found ? <Paper initial={found} /> : <Navigate to="/bas?che-do=thi-thu" replace />;
}

const answered = (m: Mock, id: string) => !!m.answers[id]?.trim();

function Paper({ initial }: { initial: Mock }) {
  const go = useNavigate();
  const [m, setM] = useState(initial);
  const [confirm, setConfirm] = useState(false);
  const latest = useRef(m);
  const done = !!m.submitted;

  const update = (next: Mock) => {
    latest.current = next;
    setM(next);
    saveMock(next);
  };

  useEffect(() => {
    if (done) return;
    const t = setInterval(() => {
      if (document.hidden) return;
      const next = { ...latest.current, elapsed: latest.current.elapsed + 1 };
      latest.current = next;
      setM(next);
      if (next.elapsed % 5 === 0) saveMock(next);
    }, 1000);
    return () => {
      clearInterval(t);
      saveMock(latest.current);
    };
  }, [done]);

  const missing = m.ids.filter((id) => !answered(m, id)).length;

  const submit = () => {
    if (missing > 0 && !confirm) return setConfirm(true);
    const next = { ...latest.current, submitted: true };
    update(next);
    saveProgress(
      Object.fromEntries(
        next.ids.filter((id) => answered(next, id)).map((id) => [id, scoreOf(next, id)]),
      ),
    );
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const again = () => {
    const n = newMock();
    saveMock(n);
    go(`/bas/thi-thu/${n.id}`);
  };

  const jump = (id: string) =>
    document.getElementById(`q-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const dot = (id: string) => {
    if (!done)
      return answered(m, id)
        ? 'border-gold bg-gold-soft text-ink'
        : 'border-line-2 bg-white text-ink-2';
    const s = scoreOf(m, id);
    return s === 1
      ? 'border-ok bg-ok-soft text-ok'
      : s > 0
        ? 'border-gold bg-gold-soft text-ink'
        : 'border-no bg-no-soft text-no';
  };

  const points = (
    <p className="leading-none tracking-[-0.03em]">
      <span className="text-[72px] text-bronze lg:text-[64px]">{num(mockPoints(m))}</span>
      <span className="text-[26px] text-ink-3">/{TOTAL_POINTS}</span>
    </p>
  );
  const action = done ? (
    <Button onClick={again} className="lg:w-full">
      Đề mới
    </Button>
  ) : (
    <Button onClick={submit} className="lg:w-full">
      {confirm && missing > 0 ? `Còn ${missing} câu · Nộp` : 'Nộp bài'}
    </Button>
  );

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_200px] lg:gap-16 -mt-7 sm:-mt-14">
      <div>
        <Link
          to="/bas?che-do=thi-thu"
          aria-label="Thoát"
          className="-ml-3 grid size-10 place-items-center rounded-full text-ink-2 transition-colors hover:bg-gold-soft hover:text-bronze"
        >
          <Cross />
        </Link>
        {done && <div className="mt-6 lg:hidden">{points}</div>}

        {sections.map((s) => {
          const ids = m.ids.filter((id) => byId.get(id)!.s === s.n);
          const got = ids.reduce((t, id) => t + scoreOf(m, id), 0) * (s.points / s.count);
          return (
            <section key={s.n} className="mt-8 mb-16" aria-labelledby={`s-${s.n}`}>
              <h2
                id={`s-${s.n}`}
                className="flex items-baseline justify-between gap-6 border-b border-line-2 pb-4 text-[16px] leading-snug"
              >
                <span className="text-pretty">
                  <span className="font-normal">Section {s.n}.</span> {s.prompt}
                </span>
                <span className="shrink-0 text-bronze">
                  {done && `${num(got, 2)}/`}
                  {num(s.points)}đ
                </span>
              </h2>
              <ol>
                {ids.map((id) => (
                  <li
                    key={id}
                    id={`q-${id}`}
                    className="flex scroll-mt-20 gap-3 border-b border-line py-8 last:border-0 sm:gap-5"
                  >
                    <span className="w-6 shrink-0 text-[17px] leading-relaxed text-bronze tabular-nums">
                      {m.ids.indexOf(id) + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <QuestionView
                        compact
                        q={byId.get(id)!}
                        value={m.answers[id] ?? ''}
                        shown={done}
                        mark={m.marks[id]}
                        onChange={(v) => {
                          setConfirm(false);
                          update({
                            ...latest.current,
                            answers: { ...latest.current.answers, [id]: v },
                          });
                        }}
                        onMark={(k) => {
                          const marks = { ...m.marks };
                          if (k === undefined) delete marks[id];
                          else marks[id] = k;
                          const next = { ...latest.current, marks };
                          update(next);
                          saveProgress({ [id]: scoreOf(next, id) });
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-28">
          {done && <div className="mb-3">{points}</div>}
          <div className="flex items-center justify-between">
            <p
              className={`tabular-nums ${done ? 'text-[15px] text-ink-2' : 'text-[34px] leading-none'}`}
            >
              {clock(m.elapsed)}
            </p>
            {!done && <SoundToggle />}
          </div>
          <div className="mt-8 grid grid-cols-5 gap-2">
            {m.ids.map((id, i) => (
              <button
                key={id}
                type="button"
                onClick={() => jump(id)}
                aria-label={`Câu ${i + 1}`}
                className={`grid aspect-square place-items-center rounded-full border text-[12px] font-normal lift ${dot(id)}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <div className="mt-8">{action}</div>
        </div>
      </aside>

      <div className="sticky bottom-0 -mx-5 flex items-center justify-between bg-paper px-5 py-4 sm:-mx-10 sm:px-10 lg:hidden">
        <span className="flex items-baseline gap-4 tabular-nums">
          <span className="text-[20px]">{clock(m.elapsed)}</span>
          {!done && (
            <span className="text-[14px] text-ink-2">
              {m.ids.length - missing}/{m.ids.length}
            </span>
          )}
        </span>
        <span className="flex items-center gap-3">
          {!done && <SoundToggle />}
          {action}
        </span>
      </div>
    </div>
  );
}
