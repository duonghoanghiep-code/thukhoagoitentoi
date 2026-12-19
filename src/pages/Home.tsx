import { Link } from 'react-router-dom';
import { dLabel, pad, subjects, viDate } from '@/content/subjects';
import { ArrowDisc, Motif } from '@/components/Lines';
import { Timeline } from '@/components/Timeline';

export function Home() {
  return (
    <>
      <h1 className="text-[clamp(25px,7.4vw,64px)] leading-[1.1] tracking-[-0.01em] whitespace-nowrap uppercase">
        Thủ khoa <span className="text-bronze">gọi tên</span> tôi
      </h1>

      <div className="mt-20 sm:mt-24">
        <Timeline
          nodes={subjects.map((s) => ({
            label: s.code,
            to: `/${s.slug}`,
            date: viDate(s.examDate),
            countdown: dLabel(s.examDate),
          }))}
        />
      </div>

      <ul className="mt-20 grid gap-5 sm:mt-24 sm:grid-cols-2">
        {subjects.map((s, i) => (
          <li key={s.slug} className="rise" style={{ animationDelay: `${0.1 + i * 0.07}s` }}>
            <Link
              to={`/${s.slug}`}
              aria-label={`${s.code}${s.name ? ` — ${s.name}` : ''}`}
              className="group relative flex h-full min-h-[210px] flex-col overflow-hidden rounded-[22px] border border-line bg-white p-8 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-gold-soft hover:shadow-[0_18px_40px_-28px_rgba(120,80,20,0.35)] sm:min-h-[260px]"
            >
              <span
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#fdf0d9] via-[#fdf6ea] to-white opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
                aria-hidden
              />
              <Motif
                index={i}
                className="pointer-events-none absolute -right-2 -bottom-2 size-44 text-gold/35 transition-colors duration-500 group-hover:text-gold/70"
              />
              <p className="eyebrow relative tracking-[0.12em]">{pad(i + 1)}</p>
              <h2 className="relative mt-3 text-[40px] leading-none tracking-[-0.01em]">
                {s.code}
              </h2>
              {s.name && <p className="relative mt-3 text-[15px] text-ink-2">{s.name}</p>}
              <span className="relative mt-auto pt-10">
                <ArrowDisc />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
