import { Link } from 'react-router-dom';

type Node = { label: string; to: string; active?: boolean };

/** Horizontal line with dots, like the FLF3001 course timeline. */
export function Timeline({ nodes }: { nodes: Node[] }) {
  return (
    <nav aria-label="Các môn" className="relative">
      <div
        className="absolute inset-x-[calc(100%/var(--n)/2)] top-[7px] h-[1.5px] bg-line-2"
        style={{ ['--n' as string]: nodes.length }}
        aria-hidden
      >
        <div className="h-full origin-left animate-[grow_1.2s_cubic-bezier(.6,0,.2,1)_both] bg-gold" />
      </div>
      <ol
        className="relative grid"
        style={{ gridTemplateColumns: `repeat(${nodes.length}, minmax(0, 1fr))` }}
      >
        {nodes.map((n, i) => (
          <li key={n.to} className="flex justify-center">
            <Link to={n.to} className="group flex flex-col items-center gap-3">
              <span
                className="pop block size-[15px] rounded-full border border-gold bg-gold-soft transition-all duration-300 group-hover:scale-125 group-hover:bg-gold"
                style={{ animationDelay: `${0.25 + i * 0.12}s` }}
              />
              <span className="text-[13px] font-normal tracking-[0.08em] text-ink-2 transition-colors group-hover:text-ink">
                {n.label}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
