import { useId } from 'react';
import clsx from 'clsx';

/** Streak flame. `lit` = studied today; unlit flames turn to soft ash. */
export function Flame({
  size = 56,
  lit = true,
  className,
}: {
  size?: number;
  lit?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden
      className={clsx(lit && 'animate-breathe', className)}
    >
      <defs>
        <linearGradient id={`${id}-o`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={lit ? '#C2410C' : '#8a7a69'} />
          <stop offset="0.55" stopColor={lit ? '#F59E0B' : '#b3a594'} />
          <stop offset="1" stopColor={lit ? '#FDE68A' : '#d8cdbf'} />
        </linearGradient>
        <linearGradient id={`${id}-i`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={lit ? '#FBBF24' : '#cfc3b4'} />
          <stop offset="1" stopColor={lit ? '#FFFBEB' : '#efe8de'} />
        </linearGradient>
      </defs>
      <path
        d="M32 4c2.5 9 15 15.5 15 32.5C47 47.3 40.3 56 32 56S17 47.3 17 36.5c0-7.6 4-12.6 7.6-15.8.2 5.3 2.3 8.6 5.4 9.6C28 21 29.6 11.6 32 4z"
        fill={`url(#${id}-o)`}
      />
      <path
        d="M32 30c1.4 5 8 7.6 8 15.2 0 5.4-3.6 9.3-8 9.3s-8-3.9-8-9.3c0-3.6 1.8-6 3.6-7.4.3 2.6 1.4 4 3 4.5-.8-4.3.4-8.3 1.4-12.3z"
        fill={`url(#${id}-i)`}
      />
    </svg>
  );
}
