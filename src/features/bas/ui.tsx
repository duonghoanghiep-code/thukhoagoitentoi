import { forwardRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';

/** `*in nghiêng*` và chỗ trống `____` trong ngân hàng đề. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*.+?\*|_{3,4})/g).map((t, i) => {
        if (t === '____')
          return (
            <span key={i} className="inline-block w-[4.5em] border-b border-ink-3">
              <span className="sr-only">____</span>
            </span>
          );
        // chỗ trống của câu khác trong cùng đoạn văn
        if (t === '___')
          return (
            <span key={i} className="inline-block w-[2.5em] border-b border-line-2">
              <span className="sr-only">___</span>
            </span>
          );
        return i % 2 ? <em key={i}>{t.slice(1, -1)}</em> : t;
      })}
    </>
  );
}

const base =
  'inline-flex h-12 items-center justify-center gap-2.5 rounded-full px-6 text-[15px] font-normal whitespace-nowrap [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:translate-x-1 disabled:opacity-35';

const tones = {
  ink: 'lift bg-ink text-paper hover:bg-gold hover:text-ink',
  line: 'lift border border-line-2 bg-white/60 text-ink-2 hover:text-ink',
};

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { tone?: keyof typeof tones }
>(({ tone = 'ink', className = '', ...props }, ref) => (
  <button ref={ref} type="button" className={`${base} ${tones[tone]} ${className}`} {...props} />
));
Button.displayName = 'Button';

export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
  small,
}: {
  label: string;
  value: T | undefined;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  small?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-full border border-line-2 bg-white/60 p-1"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`rounded-full font-normal whitespace-nowrap transition-colors ${small ? 'h-8 px-3.5 text-[13px]' : 'h-10 px-4 text-[14px] sm:px-5'} ${o.value === value ? 'bg-gold-soft text-ink' : 'text-ink-2 hover:bg-gold-soft/60 hover:text-bronze'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Check({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" className={className} aria-hidden>
      <path
        d="m3 8.5 3.4 3.4L13 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Cross({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" className={className} aria-hidden>
      <path
        d="m4 4 8 8M12 4l-8 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Vòng phần trăm. */
export function Dial({ pct }: { pct: number }) {
  const c = 2 * Math.PI * 24;
  return (
    <span className="relative grid size-16 shrink-0 place-items-center">
      <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="28" cy="28" r="24" fill="none" strokeWidth="2" className="stroke-line-2" />
        <circle
          cx="28"
          cy="28"
          r="24"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="stroke-gold transition-[stroke-dashoffset] duration-700"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          opacity={pct ? 1 : 0}
        />
      </svg>
      <span className="text-[15px] font-normal">{pct}%</span>
    </span>
  );
}

export const num = (n: number, digits = 1) =>
  n.toLocaleString('vi-VN', { maximumFractionDigits: digits });

export const clock = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export function Tool({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: (e: MouseEvent) => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      // giữ con trỏ ở ô gõ
      onPointerDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="lift grid size-10 place-items-center rounded-full border border-line-2 bg-white/60 text-ink-2 hover:text-bronze aria-pressed:border-gold aria-pressed:bg-gold-soft aria-pressed:text-ink"
    >
      <svg
        viewBox="0 0 18 18"
        width="17"
        height="17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {children}
      </svg>
    </button>
  );
}

/** Chấm tròn hổ phách: câu do giáo viên cung cấp. */
export function Seal({ className = '' }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Câu của giáo viên"
      className={`inline-block size-[0.55em] shrink-0 rounded-full bg-gold shadow-[0_0_0_0.2em_var(--color-gold-soft)] ${className}`}
    />
  );
}
