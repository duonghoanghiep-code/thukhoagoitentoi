import { sample } from './lessons';
import { Editor, Result, TimerBar, useSession } from './Writing';

export const PRACTICE_MINUTES = 30;

export function Practice({ code, title }: { code: string; title: string }) {
  const { s, left, begin, answer, submit, reset } = useSession(
    `tthcm:luyen:${code}`,
    PRACTICE_MINUTES,
  );
  const model = sample(code)!;

  if (!s)
    return (
      <div className="grid min-h-80 place-items-center">
        <button
          type="button"
          onClick={begin}
          aria-label={`Bắt đầu viết, ${PRACTICE_MINUTES} phút`}
          className="lift grid size-36 place-content-center rounded-full border border-[#d29d3c] bg-linear-to-br from-[#f0ca76] to-[#dfad4c] text-center text-[#3b2806] shadow-[0_24px_40px_-24px_rgb(150_101_26/0.9)]"
        >
          <span className="block text-[44px] leading-none">{PRACTICE_MINUTES}</span>
          <span className="text-[13px]">phút</span>
        </button>
      </div>
    );

  return (
    <div className="pt-4">
      <h1 className="py-3 text-[20px] leading-snug">{title}</h1>
      {!s.done ? (
        <>
          <TimerBar left={left} onSubmit={submit} />
          <Editor label={title} value={s.answers[0] ?? ''} onChange={(v) => answer(0, v)} />
        </>
      ) : (
        <>
          <Result sample={model} text={s.answers[0] ?? ''} />
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={reset}
              className="lift rounded-full border border-line-2 px-5 py-2.5 text-[15px] text-ink-2"
            >
              Viết lại
            </button>
          </div>
        </>
      )}
    </div>
  );
}
