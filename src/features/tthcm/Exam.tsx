import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Scores } from '@/components/Scores';
import { type Exam } from '@/content/tthcm/exams';
import { Button, Cross } from '@/features/bas/ui';
import { sample } from './lessons';
import {
  dropMock,
  examOf,
  getMocks,
  MINUTES,
  newMock,
  points,
  saveMock,
  scored,
  written,
  type Mock,
} from './mock';
import { Editor, Result, TimerBar } from './Writing';

/** `*…*` in nghiêng. */
const rich = (t: string) => t.split('*').map((x, i) => (i % 2 ? <i key={i}>{x}</i> : x));

/** Trình bày theo đề in của ĐHQGHN: Times New Roman, hai cột tiêu đề, căn đều. */
function Paper({ exam }: { exam: Exam }) {
  return (
    <article className="@container border border-line-2 bg-white font-exam font-[400] text-[#141414] shadow-[0_30px_60px_-48px_rgb(176_122_34/0.8)]">
      <div className="px-[6cqw] py-[5.5cqw] text-[16px] @xl:text-[min(18px,2.05cqw)]">
        <header className="grid items-start gap-y-4 leading-[1.4] @xl:grid-cols-[5fr_8fr] @xl:gap-x-[2.5cqw]">
          <div className="text-center uppercase">
            <p>Đại học Quốc gia Hà Nội</p>
            <p className="font-bold text-balance whitespace-pre-line">{exam.school}</p>
            <div className="mx-auto mt-[0.5em] w-[9em] border-t border-dashed border-current" />
          </div>
          <div>
            <p className="text-[1.08em] font-bold text-balance uppercase @xl:whitespace-nowrap">
              <span className="inline-block">Đề thi hết môn học {exam.term},</span>{' '}
              <span className="inline-block">năm học {exam.year}</span>
            </p>
            <p>
              Môn thi: <b>Tư tưởng Hồ Chí Minh</b>
            </p>
            <p>Thời gian làm bài: {MINUTES} phút</p>
            <p>Loại đề thi: {exam.openBook ? 'Được' : 'Không được'} sử dụng tài liệu</p>
            {exam.audience && <p className="whitespace-pre-wrap">Đối tượng thi: {exam.audience}</p>}
          </div>
        </header>
        <ol className="mt-[2.2em] space-y-[0.9em] text-justify text-[1.06em] leading-[1.65]">
          {exam.questions.map((q, i) => (
            <li key={i}>
              {q.text.split('\n').map((line, k) => (
                <p key={k} className="indent-[2.2em]">
                  {k === 0 && (
                    <>
                      <b className="underline underline-offset-[0.2em]">Câu {i + 1}</b>{' '}
                      <i>({q.points.toFixed(1)} điểm)</i>:{' '}
                    </>
                  )}
                  {rich(line)}
                </p>
              ))}
            </li>
          ))}
        </ol>
        <div className="mt-[1em] flex items-end">
          <span className="mb-[0.35em] flex-1 border-b-2 border-dotted border-current" />
          HẾT
          <span className="mb-[0.35em] flex-1 border-b-2 border-dotted border-current" />
        </div>
        <p className="mt-[1.1em] text-center italic">Cán bộ coi thi không giải thích gì thêm!</p>
      </div>
    </article>
  );
}

const vn = (x: number) => x.toLocaleString('vi-VN');
const HOME = '/tthcm?part=3';
const path = (id: string) => `/tthcm/thi/${id}`;

function Dice({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Bốc đề ngẫu nhiên"
      className="lift grid size-24 place-items-center rounded-full border border-[#d29d3c] bg-linear-to-br from-[#f0ca76] to-[#dfad4c] text-[#3b2806] shadow-[0_24px_40px_-24px_rgb(150_101_26/0.9)]"
    >
      <svg viewBox="0 0 24 24" className="size-9" fill="none" stroke="currentColor" aria-hidden>
        <path
          d="M3 7h3c5 0 7 10 12 10h3M3 17h3c5 0 7-10 12-10h3M18 4l3 3-3 3M18 14l3 3-3 3"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

/** Trang phần 03: bốc đề, làm tiếp bài dở và thành tích các lần thi. */
export function MockExam() {
  const go = useNavigate();
  const [mocks] = useState(getMocks);
  const open = mocks.filter((m) => !m.done && written(m)).at(-1);

  return (
    <div>
      <div className="flex flex-col items-center gap-6 py-10">
        <Dice onClick={() => go(path(newMock().id))} />
        {open && (
          <Button tone="line" onClick={() => go(path(open.id))}>
            Tiếp tục
          </Button>
        )}
      </div>
      <Scores
        total={10}
        attempts={mocks
          .filter((m) => m.done)
          .map((m) => ({ id: m.id, at: m.at, score: m.score ?? 0, to: path(m.id) }))}
      />
    </div>
  );
}

export function MockSession() {
  const { id } = useParams();
  const found = getMocks().find((m) => m.id === id);
  return found ? <Attempt key={found.id} initial={found} /> : <Navigate to={HOME} replace />;
}

function Attempt({ initial }: { initial: Mock }) {
  const go = useNavigate();
  const [m, setM] = useState(initial);
  const latest = useRef(m);
  const exam = examOf(m)!;
  const done = !!m.done;
  const left = Math.max(0, MINUTES * 60 - m.elapsed);

  const update = (next: Mock) => {
    latest.current = next;
    setM(next);
    saveMock(next);
  };
  const submit = () => {
    update(scored({ ...latest.current, done: true }));
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (done) return;
    const t = setInterval(() => {
      if (document.hidden) return;
      const next = { ...latest.current, elapsed: latest.current.elapsed + 1 };
      // hết giờ thì tự nộp
      update(next.elapsed >= MINUTES * 60 ? scored({ ...next, done: true }) : next);
    }, 1000);
    return () => clearInterval(t);
  }, [done]);

  const exit = () => {
    // chưa viết gì thì không tính là một lần làm
    if (!done && !written(latest.current)) dropMock(m.id);
    go(HOME);
  };
  const onEsc = useRef(exit);
  useEffect(() => {
    onEsc.current = exit;
  });
  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === 'Escape' && !e.isComposing && onEsc.current();
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);

  const given = done ? points(exam, m) : [];
  const complete = given.every((p) => p !== undefined);

  const close = (
    <Link
      to={HOME}
      onClick={(e) => {
        e.preventDefault();
        exit();
      }}
      aria-label="Thoát"
      className="-ml-3 grid size-10 place-items-center rounded-full text-ink-2 transition-colors hover:bg-gold-soft hover:text-bronze"
    >
      <Cross />
    </Link>
  );

  return (
    <div className="-mt-7 sm:-mt-14">
      {done ? (
        <div className="sticky top-14 z-20 -mx-2 bg-paper px-2 py-3">{close}</div>
      ) : (
        <TimerBar left={left} onSubmit={submit} lead={close} />
      )}
      {done && (
        <p className="mb-6 leading-none tracking-[-0.03em]" aria-label="Điểm ước tính">
          <span className="text-[72px] text-bronze">{vn(m.score ?? 0)}</span>
          <span className="text-[26px] text-ink-3">/10</span>
          {!complete && <span className="ml-3 text-[14px] text-ink-2">chưa đủ câu</span>}
        </p>
      )}
      <Paper exam={exam} />
      {exam.questions.map((q, i) => {
        const model = q.code ? sample(q.code) : null;
        const got = given[i];
        return (
          <section key={i} className="mt-8" aria-label={`Câu ${i + 1}`}>
            <h2 className="mb-3 flex items-baseline justify-between text-[18px]">
              <span>Câu {i + 1}</span>
              <span className="text-[15px] text-bronze">
                {got !== undefined && `${vn(got)}/`}
                {q.points}đ
              </span>
            </h2>
            {!done ? (
              <Editor
                label={`Câu ${i + 1}`}
                value={m.answers[i] ?? ''}
                onChange={(v) => {
                  const answers = [...latest.current.answers];
                  answers[i] = v;
                  update({ ...latest.current, answers });
                }}
              />
            ) : model ? (
              <Result sample={model} text={m.answers[i] ?? ''} />
            ) : (
              <>
                <p className="rounded-[22px] border border-line-2 bg-white px-5 py-6 leading-[1.9] whitespace-pre-wrap sm:px-8">
                  {m.answers[i]}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="mr-2 text-[14px] text-ink-2">Chưa có bài mẫu, tự chấm</span>
                  {Array.from({ length: q.points * 2 + 1 }, (_, k) => k / 2).map((v) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={m.marks?.[i] === v}
                      onClick={() => {
                        const marks = [...(m.marks ?? [])];
                        marks[i] = v;
                        update(scored({ ...latest.current, marks }));
                      }}
                      className="size-10 rounded-full border border-line-2 text-[13px] aria-pressed:border-gold aria-pressed:bg-gold-soft"
                    >
                      {vn(v)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </section>
        );
      })}
      {done && (
        <div className="mt-10 flex justify-center">
          <Dice onClick={() => go(path(newMock().id))} />
        </div>
      )}
    </div>
  );
}
