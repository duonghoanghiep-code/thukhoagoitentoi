import { useState, type KeyboardEvent } from 'react';
import { Motif } from '@/components/Lines';
import { Rich } from '../ui';
import { keySentence, type Essay, type Paragraph, type Sentence } from './essays';

/* Màu các lớp nhân, từ trên xuống: xà lách, cà chua, phô mai, thịt. */
const FILLINGS = [
  'bg-[#e7eedc] rounded-[22px] sm:-mx-3',
  'bg-[#f7ded2] rounded-[18px]',
  'bg-[#fae6b4] rounded-[14px] sm:-mx-2',
  'bg-[#e3cdb0] rounded-[22px]',
];
const TOP = 'bg-[#f1d39a] rounded-t-[56px] sm:rounded-t-[96px] rounded-b-[16px]';
const BOTTOM = 'bg-[#f1d39a] rounded-b-[44px] sm:rounded-b-[56px] rounded-t-[16px]';

function Seeds() {
  const at = [
    [18, 26, -20],
    [30, 12, 12],
    [43, 24, -8],
    [57, 10, 18],
    [70, 24, -14],
    [83, 16, 24],
  ];
  return (
    <span className="pointer-events-none absolute inset-x-0 top-0 h-12" aria-hidden>
      {at.map(([x, y, r]) => (
        <span
          key={x}
          className="absolute h-[5px] w-[11px] rounded-full bg-[#fdf4df]"
          style={{ left: `${x}%`, top: y, rotate: `${r}deg` }}
        />
      ))}
    </span>
  );
}

function Line({
  s,
  open,
  onToggle,
  onStep,
}: {
  s: Sentence;
  open: boolean;
  onToggle: () => void;
  onStep: (d: 1 | -1) => void;
}) {
  const strong = s.key === 'T' || s.key === 'P';
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') onToggle();
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') onStep(1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') onStep(-1);
    else return;
    e.preventDefault();
  };
  return (
    <>
      <span
        role="button"
        tabIndex={0}
        data-line
        aria-expanded={open}
        onClick={onToggle}
        onKeyDown={onKey}
        className={`cursor-pointer rounded-[6px] box-decoration-clone px-1 py-0.5 transition-colors ${strong ? 'font-normal' : ''} ${open ? 'bg-ink text-paper' : 'hover:bg-white/80'}`}
      >
        <Rich text={s.en} />
      </span>{' '}
      {open && (
        <span className="rise my-3 block rounded-[18px] bg-white p-5 text-[15px] leading-relaxed sm:p-6">
          <span className="block text-[13px] font-normal text-bronze">{s.role}</span>
          <span className="mt-1.5 block text-[16px]">{s.vi}</span>
          {s.phrases.length > 0 && (
            <span className="mt-4 grid gap-x-8 gap-y-1.5 border-t border-line pt-4 sm:grid-cols-2">
              {s.phrases.map(([en, vi]) => (
                <span key={en}>
                  <span className="font-normal">{en}</span> <span className="text-ink-2">{vi}</span>
                </span>
              ))}
            </span>
          )}
        </span>
      )}
    </>
  );
}

function Layer({
  p,
  open,
  onToggle,
  shape,
  top,
}: {
  p: Paragraph;
  open: boolean;
  onToggle: () => void;
  shape: string;
  top: boolean;
}) {
  const [line, setLine] = useState<number | null>(null);
  const step = (from: number, d: 1 | -1) => {
    const to = from + d;
    if (to < 0 || to >= p.sentences.length) return;
    setLine(to);
    const lines =
      document.activeElement?.parentElement?.querySelectorAll<HTMLElement>('[data-line]');
    lines?.[to]?.focus();
  };
  return (
    <section className={`relative border border-transparent ${shape} ${open ? '' : 'lift'}`}>
      {top && <Seeds />}
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={`relative block w-full rounded-[inherit] px-7 text-left sm:px-14 ${top ? 'pt-14' : 'pt-6'} ${open ? 'pb-2' : 'pb-6'}`}
      >
        <span className="block text-[21px] leading-snug sm:text-[25px]">{p.cue}</span>
        {!open && (
          <span className="mt-1.5 line-clamp-2 text-[15px] text-ink-2">
            <Rich text={keySentence(p).en} />
          </span>
        )}
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-500 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div
          className="overflow-hidden"
          ref={(el) => {
            if (el) el.inert = !open;
          }}
        >
          <div className="px-6 pt-1 pb-8 text-[17px] leading-[1.95] sm:px-13">
            {p.sentences.map((s, i) => (
              <Line
                key={i}
                s={s}
                open={line === i}
                onToggle={() => setLine(line === i ? null : i)}
                onStep={(d) => step(i, d)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Burger({ essay }: { essay: Essay }) {
  const count = essay.paragraphs.length;
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set());
  const all = open.size === count;
  const toggle = (i: number) => {
    const next = new Set(open);
    if (!next.delete(i)) next.add(i);
    setOpen(next);
  };

  return (
    <div className="mx-auto max-w-3xl pt-8">
      <header className="relative overflow-hidden rounded-[30px] border border-[#ecd9b4] bg-[linear-gradient(120deg,#fbedcf,#fdf6e8_55%,#fbf3e2)] px-7 py-8 shadow-[0_30px_60px_-44px_rgb(176_122_34/0.6)] sm:px-14 sm:py-12">
        <Motif
          index={0}
          className="pointer-events-none absolute -top-px -right-px size-20 -scale-y-100 text-gold/45 sm:size-32"
        />
        <div className="relative">
          <h1 className="text-[34px] leading-tight tracking-[-0.01em] text-bronze sm:text-[46px]">
            {essay.topic}
          </h1>
          <div className="mt-5 space-y-3 text-[16px] leading-[1.75] text-pretty sm:text-[17px]">
            {essay.prompt.map((t) => (
              <p
                key={t}
                className={t.startsWith('*') ? 'text-[13px] break-words text-ink-2' : undefined}
              >
                {t}
              </p>
            ))}
          </div>
        </div>
      </header>
      <div className="mt-6 mb-2 flex justify-end">
        <button
          type="button"
          onClick={() => setOpen(all ? new Set() : new Set(essay.paragraphs.keys()))}
          className="rounded-full px-3 py-1.5 text-[14px] font-normal text-ink-2 transition-colors hover:bg-gold-soft/60 hover:text-bronze"
        >
          {all ? 'Đóng hết' : 'Mở hết'}
        </button>
      </div>
      <div className="space-y-1.5">
        {essay.paragraphs.map((p, i) => (
          <Layer
            key={i}
            p={p}
            top={i === 0}
            open={open.has(i)}
            onToggle={() => toggle(i)}
            shape={i === 0 ? TOP : i === count - 1 ? BOTTOM : FILLINGS[(i - 1) % FILLINGS.length]}
          />
        ))}
      </div>
    </div>
  );
}
