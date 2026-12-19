/** Minimal line-shape illustrations. No icons, only strokes. */

export function Arrow({
  dir = 'right',
  className = '',
}: {
  dir?: 'right' | 'left';
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      className={className}
      aria-hidden
      style={dir === 'left' ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        d="M2.5 8h11M9 3.5 13.5 8 9 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowDisc({ dir = 'right' }: { dir?: 'right' | 'left' }) {
  return (
    <span className="grid size-9 place-items-center rounded-full bg-ink text-paper transition-transform duration-300 group-hover:translate-x-0.5">
      <Arrow dir={dir} />
    </span>
  );
}

export function Ring({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" width="12" height="12" className={className} aria-hidden>
      <circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

/** A distinct geometric line motif per subject. */
export function Motif({ index, className = '' }: { index: number; className?: string }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1,
    vectorEffect: 'non-scaling-stroke' as const,
  };
  const shapes = [
    // concentric arcs
    <g key="a">
      {[30, 50, 70, 90].map((r) => (
        <circle key={r} cx="120" cy="120" r={r} {...common} />
      ))}
    </g>,
    // stacked lines
    <g key="b">
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line key={i} x1={40 + i * 12} y1="120" x2="120" y2={40 + i * 12} {...common} />
      ))}
    </g>,
    // nested squares, rotated
    <g key="c">
      {[20, 38, 56, 74].map((s, i) => (
        <rect
          key={s}
          x={120 - s}
          y={120 - s}
          width={s * 2}
          height={s * 2}
          transform={`rotate(${i * 9} 120 120)`}
          {...common}
        />
      ))}
    </g>,
    // waves
    <g key="d">
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M10 ${60 + i * 14} q 27.5 -18 55 0 t 55 0`} {...common} />
      ))}
    </g>,
  ];
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      aria-hidden
      preserveAspectRatio="xMaxYMax meet"
    >
      {shapes[index % shapes.length]}
    </svg>
  );
}
