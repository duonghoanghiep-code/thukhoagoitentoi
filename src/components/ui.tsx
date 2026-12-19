import {
  forwardRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
    loading?: boolean;
    size?: 'sm' | 'md' | 'lg';
  }
>(function Button(
  { variant = 'primary', loading, size = 'md', className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={clsx(
        'relative inline-flex select-none items-center justify-center gap-2 rounded-xl font-normal transition-all duration-150',
        'active:scale-[0.97] disabled:pointer-events-none disabled:opacity-55',
        size === 'sm' && 'h-9 px-3.5 text-sm',
        size === 'md' && 'h-11 px-5 text-[15px]',
        size === 'lg' && 'h-13 px-6 text-base',
        variant === 'primary' &&
          'bg-gradient-to-b from-amber-400 to-amber-600 text-[#2b1a06] shadow-[0_1px_0_rgb(255_255_255/0.4)_inset,0_6px_16px_-6px_rgb(217_119_6/0.6)] hover:brightness-105',
        variant === 'secondary' &&
          'border border-line-strong bg-surface text-ink hover:bg-surface-2',
        variant === 'ghost' && 'text-ink-2 hover:bg-accent-soft hover:text-ink',
        variant === 'danger' && 'bg-danger-soft text-danger hover:brightness-95',
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
});

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean; trailing?: ReactNode }
>(function Input({ className, invalid, trailing, ...rest }, ref) {
  return (
    <div className="relative">
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={clsx(
          'h-12 w-full rounded-xl border bg-surface px-4 text-[15px] font-light text-ink placeholder:text-ink-3',
          'transition-[border-color,box-shadow] duration-150 outline-none',
          'focus:border-amber-500 focus:shadow-[0_0_0_4px_var(--accent-soft)]',
          invalid ? 'border-danger' : 'border-line-strong',
          trailing ? 'pr-12' : '',
          className,
        )}
        {...rest}
      />
      {trailing && <div className="absolute inset-y-0 right-2 flex items-center">{trailing}</div>}
    </div>
  );
});

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-normal text-ink-2">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-sm text-ink-3">{hint}</p>
      ) : null}
    </div>
  );
}

export function Card({
  className,
  children,
  as: Tag = 'section',
}: {
  className?: string;
  children: ReactNode;
  as?: 'section' | 'div' | 'article';
}) {
  return (
    <Tag
      className={clsx(
        'rounded-[var(--radius-card)] border border-line bg-surface shadow-soft',
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Badge({
  children,
  tone = 'amber',
}: {
  children: ReactNode;
  tone?: 'amber' | 'neutral' | 'green';
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-normal',
        tone === 'amber' && 'bg-accent-soft text-amber-800 dark:text-amber-300',
        tone === 'neutral' && 'bg-sunken text-ink-2',
        tone === 'green' && 'bg-mastered-soft text-mastered',
      )}
    >
      {children}
    </span>
  );
}

export function ProgressRing({
  value,
  size = 64,
  stroke = 6,
  color = 'var(--accent)',
  track = 'var(--line)',
  children,
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: ReactNode;
  label?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div
      className="relative inline-grid place-items-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(.2,.8,.2,1)' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export function ProgressBar({
  value,
  color = 'var(--accent)',
  className,
}: {
  value: number;
  color?: string;
  className?: string;
}) {
  return (
    <div
      className={clsx('h-2 overflow-hidden rounded-full bg-sunken', className)}
      role="progressbar"
      aria-valuenow={Math.round(value * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-out"
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color }}
      />
    </div>
  );
}
