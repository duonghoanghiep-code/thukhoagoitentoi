import { Link } from 'react-router-dom';
import { pad, subjects } from '@/content/subjects';
import { ArrowDisc, Motif } from '@/components/Lines';
import { Timeline } from '@/components/Timeline';

export function Home() {
  return (
    <>
      <p className="eyebrow">Ôn thi</p>
      <h1 className="mt-4 text-[40px] leading-[1.12] tracking-[-0.01em] uppercase sm:text-[64px]">
        Thủ khoa
        <br />
        <span className="text-bronze">gọi tên</span> tôi
      </h1>
      <p className="mt-6 flex items-baseline gap-3 text-[20px] tracking-[0.06em] uppercase sm:text-[24px]">
        <span className="text-ink-3">Môn</span>
        <span className="font-normal">{pad(subjects.length)}</span>
      </p>

      <div className="mt-20 sm:mt-24">
        <Timeline nodes={subjects.map((s) => ({ label: s.code, to: `/${s.slug}` }))} />
      </div>

      <ul className="mt-20 grid gap-5 sm:mt-24 sm:grid-cols-2">
        {subjects.map((s, i) => (
          <li key={s.slug} className="rise" style={{ animationDelay: `${0.1 + i * 0.07}s` }}>
            <Link
              to={`/${s.slug}`}
              className={`group relative flex h-full min-h-[210px] sm:min-h-[260px] flex-col overflow-hidden rounded-[22px] border border-line bg-white/60 p-8 transition-all duration-300 hover:-translate-y-0.5 hover:border-line-2 hover:shadow-[0_18px_40px_-28px_rgba(120,80,20,0.35)] ${
                i === 0 ? 'bg-gradient-to-br from-[#fdf3e2] to-white/60' : ''
              }`}
            >
              <Motif
                index={i}
                className="pointer-events-none absolute -right-2 -bottom-2 size-44 text-gold/35 transition-colors duration-500 group-hover:text-gold/60"
              />
              <p className="eyebrow">Môn {pad(i + 1)}</p>
              <h2 className="mt-3 text-[40px] leading-none tracking-[-0.01em]">{s.code}</h2>
              {s.name && <p className="mt-3 text-[15px] text-ink-2">{s.name}</p>}
              <span className="mt-auto flex items-center gap-3 pt-10 text-[15px] font-normal">
                <ArrowDisc />
                Ôn tập
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
