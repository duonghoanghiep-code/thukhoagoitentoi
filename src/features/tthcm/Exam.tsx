import { useMemo } from 'react';
import { exams, type Exam } from '@/content/tthcm/exams';
import { read, write } from '@/features/bas/store';
import { compare } from './compare';
import { sample } from './lessons';
import { Editor, Result, TimerBar, useSession } from './Writing';

const MINUTES = 90;
const ID = 'tthcm:thi:de';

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
            <p className="font-bold whitespace-pre-line">{exam.school}</p>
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

const quarter = (x: number) => Math.round(x * 4) / 4;
const vn = (x: number) => x.toLocaleString('vi-VN');

export function MockExam() {
  const { s, left, begin, answer, mark, submit } = useSession('tthcm:thi', MINUTES);
  const exam = exams.find((e) => e.id === read(ID, ''));
  const done = !!s?.done;

  /** Điểm ước tính: điểm câu × tỉ lệ giống bài mẫu. Câu chưa có bài mẫu thì tự chấm. */
  const auto = useMemo(
    () =>
      done && exam
        ? exam.questions.map((q, i) => {
            const model = q.code ? sample(q.code) : null;
            return model ? quarter(q.points * compare(model, s.answers[i] ?? '').ratio) : null;
          })
        : [],
    [done, exam, s],
  );

  const draw = () => {
    const pool = exams.filter((e) => e.id !== exam?.id);
    write(ID, pool[Math.floor(Math.random() * pool.length)].id);
    begin();
  };

  const dice = (
    <button
      type="button"
      onClick={draw}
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

  if (!s || !exam) return <div className="grid min-h-80 place-items-center">{dice}</div>;

  const given = (i: number) => auto[i] ?? s.marks?.[i];
  const complete = exam.questions.every((_, i) => given(i) !== undefined);
  const total = exam.questions.reduce((t, _, i) => t + (given(i) ?? 0), 0);

  return (
    <div>
      {done && (
        <p className="mb-6 leading-none tracking-[-0.03em]" aria-label="Điểm ước tính">
          <span className="text-[72px] text-bronze">{vn(total)}</span>
          <span className="text-[26px] text-ink-3">/10</span>
          {!complete && <span className="ml-3 text-[14px] text-ink-2">chưa đủ câu</span>}
        </p>
      )}
      <Paper exam={exam} />
      {!done && <TimerBar left={left} onSubmit={submit} />}
      {exam.questions.map((q, i) => {
        const model = q.code ? sample(q.code) : null;
        return (
          <section key={i} className="mt-8" aria-label={`Câu ${i + 1}`}>
            <h2 className="mb-3 flex items-baseline justify-between text-[18px]">
              <span>Câu {i + 1}</span>
              <span className="text-[15px] text-bronze">
                {done && given(i) !== undefined && `${vn(given(i)!)}/`}
                {q.points}đ
              </span>
            </h2>
            {!done ? (
              <Editor
                label={`Câu ${i + 1}`}
                value={s.answers[i] ?? ''}
                onChange={(v) => answer(i, v)}
              />
            ) : model ? (
              <Result sample={model} text={s.answers[i] ?? ''} />
            ) : (
              <>
                <p className="rounded-[22px] border border-line-2 bg-white px-5 py-6 leading-[1.9] whitespace-pre-wrap sm:px-8">
                  {s.answers[i]}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="mr-2 text-[14px] text-ink-2">Chưa có bài mẫu, tự chấm</span>
                  {Array.from({ length: q.points * 2 + 1 }, (_, k) => k / 2).map((v) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={s.marks?.[i] === v}
                      onClick={() => mark(i, v)}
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
      {done && <div className="mt-10 flex justify-center">{dice}</div>}
    </div>
  );
}
