import { Link, useParams } from 'react-router-dom';
import { dLabel, findSubject, pad, subjects, viDate } from '@/content/subjects';
import { ArrowDisc } from '@/components/Lines';
import { NotFound } from './NotFound';

export function SubjectPage() {
  const { mon } = useParams();
  const s = findSubject(mon);
  if (!s) return <NotFound />;
  const idx = subjects.indexOf(s);
  const next = subjects[(idx + 1) % subjects.length];

  return (
    <>
      <p className="eyebrow flex gap-4">
        <span>{pad(idx + 1)}</span>
        <span className="text-bronze">{dLabel(s.examDate)}</span>
        <span className="num">{viDate(s.examDate)}</span>
      </p>
      <h1 className="mt-3 text-[44px] leading-[1.1] tracking-[-0.01em] sm:text-[60px]">{s.code}</h1>
      {s.name && <p className="mt-3 text-[18px] text-ink-2">{s.name}</p>}

      <div className="mt-12 space-y-6">
        {s.parts.map((p, i) => (
          <section
            key={p.slug}
            id={p.slug}
            aria-label={p.title}
            className="scroll-mt-24 rounded-[26px] border border-gold-soft bg-gradient-to-br from-[#fdf3e2] via-[#fdf8ef] to-transparent p-8 sm:p-12"
          >
            <p className="text-[72px] leading-none tracking-[-0.03em] text-bronze sm:text-[96px]">
              {pad(i + 1)}
            </p>

            <div className="mt-10 grid h-44 place-items-center rounded-2xl border border-dashed border-line-2">
              <svg viewBox="0 0 200 40" className="h-8 w-48 text-line-2" aria-hidden>
                <line
                  x1="0"
                  y1="20"
                  x2="200"
                  y2="20"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="2 6"
                />
                <circle cx="100" cy="20" r="5" fill="#fbf8f3" stroke="currentColor" />
              </svg>
              <span className="sr-only">Chưa có nội dung</span>
            </div>
          </section>
        ))}
      </div>

      <Link
        to={`/${next.slug}`}
        className="group mt-20 flex items-center justify-between border-t border-line pt-8"
      >
        <span>
          <span className="eyebrow block">Môn tiếp theo</span>
          <span className="mt-2 block text-[28px]">{next.code}</span>
        </span>
        <ArrowDisc />
      </Link>
    </>
  );
}
