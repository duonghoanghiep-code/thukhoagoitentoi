import { useSearchParams } from 'react-router-dom';
import { dLabel, findSubject, pad, viDate } from '@/content/subjects';
import { MockExam } from '@/features/tthcm/Exam';
import { Roadmap } from '@/features/tthcm/Roadmap';

export function TthcmPage() {
  const s = findSubject('tthcm')!;
  const [params, setParams] = useSearchParams();
  const part = Math.min(Math.max(Number(params.get('part')) || 1, 1), 3);

  return (
    <div className="-mt-6 sm:-mt-12">
      <div className="flex items-end justify-between gap-6">
        <h1 className="text-[44px] leading-none tracking-[-0.01em] sm:text-[60px]">{s.code}</h1>
        <p className="flex items-baseline gap-4 pb-1 text-[14px] text-ink-2">
          <span className="font-normal text-bronze">{dLabel(s.examDate)}</span>
          <span>{viDate(s.examDate)}</span>
        </p>
      </div>

      <nav aria-label="Các phần" className="mt-10 grid grid-cols-3 border-b border-line-2">
        {[1, 2, 3].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`Phần ${n}`}
            aria-current={part === n ? 'page' : undefined}
            onClick={() => setParams(n === 1 ? {} : { part: String(n) }, { replace: true })}
            className="group relative pb-5 text-left text-ink-2 aria-[current]:text-bronze"
          >
            <span className="inline-block text-[40px] leading-none tracking-[-0.03em] transition duration-300 group-hover:-translate-y-1 group-hover:text-gold sm:text-[52px]">
              {pad(n)}
            </span>
            <span className="absolute inset-x-0 -bottom-px h-[2px] origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-[0.35] group-aria-[current]:scale-x-100" />
          </button>
        ))}
      </nav>

      {part === 1 ? (
        <section aria-label="Phần 1" className="rise mt-6">
          <Roadmap />
        </section>
      ) : part === 3 ? (
        <section aria-label="Phần 3" className="rise mt-8">
          <MockExam />
        </section>
      ) : (
        <section
          aria-label="Phần 2"
          className="rise mt-10 grid h-72 place-items-center rounded-[26px] border border-dashed border-line-2"
        >
          <svg viewBox="0 0 200 40" className="h-8 w-48 text-line-2" aria-hidden>
            <path d="M0 20h200" stroke="currentColor" strokeDasharray="2 6" />
            <circle cx="100" cy="20" r="5" className="fill-paper" stroke="currentColor" />
          </svg>
          <span className="sr-only">Chưa có nội dung</span>
        </section>
      )}
    </div>
  );
}
