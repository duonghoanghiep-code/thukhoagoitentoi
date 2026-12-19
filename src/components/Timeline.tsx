import { Link } from 'react-router-dom';

type Node = { label: string; to: string; date: string; countdown: string };

/** Horizontal line with dots, like the FLF3001 course timeline. */
export function Timeline({ nodes }: { nodes: Node[] }) {
  const last = nodes.length - 1;
  return (
    <nav aria-label="Lịch thi">
      <ol
        className="grid"
        style={{ gridTemplateColumns: `repeat(${nodes.length}, minmax(0, 1fr))` }}
      >
        {nodes.map((n, i) => (
          <li key={n.to}>
            <Link to={n.to} className="group flex flex-col items-center">
              <span className="text-[13px] font-normal tracking-[0.12em] text-bronze">
                {n.countdown}
              </span>
              <span className="mt-0.5 text-[12px] text-ink-3">{n.date}</span>
              <span className="relative mt-3 flex w-full justify-center">
                <span
                  className="absolute top-1/2 h-[1.5px] -translate-y-1/2 bg-line-2"
                  style={{ left: i === 0 ? '50%' : 0, right: i === last ? '50%' : 0 }}
                  aria-hidden
                >
                  <span
                    className="block h-full origin-left animate-[grow_0.5s_linear_both] bg-gold"
                    style={{ animationDelay: `${i * 0.35}s` }}
                  />
                </span>
                <span
                  className="pop relative block size-[15px] rounded-full border border-gold bg-gold-soft transition-all duration-300 group-hover:scale-125 group-hover:bg-gold"
                  style={{ animationDelay: `${0.15 + i * 0.35}s` }}
                />
              </span>
              <span className="mt-3 text-[13px] font-normal tracking-[0.08em] text-ink-2 transition-colors group-hover:text-ink">
                {n.label}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
