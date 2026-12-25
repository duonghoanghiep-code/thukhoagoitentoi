import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button, Dial, Tool } from '../ui';
import type { Word } from './essays';
import { playMiss, playNote } from '../piano';
import { SoundToggle, useSound } from '../sound';
import {
  accuracy,
  bare,
  blank,
  getRecite,
  goTo,
  isDone,
  needed,
  nextKey,
  press,
  redoLast,
  saveRecite,
  totalWords,
  typedWords,
  type Doc,
  type Level,
  type Recite,
} from './recite';

/* ---------- Dải từ chạy ngang ---------- */

type NoteState = 'past' | 'now' | 'next';

const Note = memo(function Note({
  word,
  state,
  level,
  typed,
  reveal,
}: {
  word: Word;
  state: NoteState;
  level: Level;
  typed: number;
  /** Số ký tự được lộ thêm kể từ vị trí đang gõ. */
  reveal: number;
}) {
  const first = nextKey(word.chars, 0);
  const cursor = state === 'now' ? nextKey(word.chars, typed) : -1;
  return (
    <span
      data-now={state === 'now' || undefined}
      className={`inline-flex shrink-0 rounded-[14px] px-2.5 py-1.5 transition-[background-color,opacity] duration-300 ${word.italic ? 'italic' : ''} ${word.ends ? 'mr-6' : ''} ${state === 'now' ? 'bg-gold-soft' : ''} ${state === 'past' ? 'opacity-35' : ''}`}
    >
      {[...word.chars].map((c, i) => {
        const key = needed(c);
        const filled = state === 'past' || (state === 'now' && i < cursor);
        const hinted =
          !key ||
          (level === 1 && i === first) ||
          (state === 'now' && i >= cursor && i < cursor + reveal);
        return (
          <span
            key={i}
            className={`border-b-2 transition-colors duration-150 ${key ? 'mx-[2px]' : ''} ${
              filled
                ? 'border-transparent text-ink'
                : `${hinted ? 'text-ink-3' : 'text-transparent'} ${
                    i === cursor
                      ? 'border-bronze'
                      : key && !(hinted && state !== 'now')
                        ? 'border-ink-3/60'
                        : 'border-transparent'
                  }`
            }`}
          >
            {c}
          </span>
        );
      })}
    </span>
  );
});

type Para = Doc['paragraphs'][number];

function Lane({ p, pos, s }: { p: Para; pos: number; s: Recite }) {
  const rail = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const place = () => {
      const now = strip.current?.querySelector<HTMLElement>('[data-now]');
      if (!now || !rail.current || !strip.current) return;
      const w = rail.current.clientWidth;
      const anchor = w * (w < 560 ? 0.16 : 0.34);
      strip.current.style.transform = `translateX(${anchor - now.offsetLeft}px)`;
    };
    place();
    void document.fonts?.ready.then(place);
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [pos]);

  return (
    <div
      ref={rail}
      className="relative h-[72px] overflow-hidden sm:h-24"
      style={{
        maskImage: 'linear-gradient(90deg, transparent, #000 14%, #000 72%, transparent)',
      }}
      aria-hidden
    >
      <div
        ref={strip}
        className="absolute inset-y-0 left-0 flex items-center text-[25px] leading-none font-normal whitespace-nowrap transition-transform duration-300 ease-out select-none sm:text-[34px]"
      >
        {p.words.map((w, i) => {
          const now = i === pos;
          return (
            <Note
              key={i}
              word={w}
              level={s.level}
              state={i < pos ? 'past' : now ? 'now' : 'next'}
              typed={now ? s.typed : 0}
              reveal={now ? (s.peek ? 99 : s.streak >= 3 ? 1 : 0) : 0}
            />
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Bài văn đang hiện dần ---------- */

const Written = memo(function Written({
  p,
  count,
  slips,
  partial,
}: {
  p: Para;
  count: number;
  slips: number[];
  /** Phần đã gõ của từ hiện tại; `null` nếu không phải đoạn đang gõ. */
  partial: string | null;
}) {
  return (
    <p className="mb-5">
      {p.words.slice(0, count).map((w, i) => (
        <span key={i}>
          <span
            className={`${w.italic ? 'italic' : ''} ${slips.includes(i) ? 'rounded-[4px] bg-no-soft text-no' : ''}`}
          >
            {w.chars}
          </span>{' '}
        </span>
      ))}
      {partial !== null && (
        <>
          <span className={p.words[count]?.italic ? 'italic' : ''}>{partial}</span>
          <span
            data-caret
            className="caret ml-px inline-block h-[1.1em] w-[2px] bg-gold align-[-0.2em]"
          />
        </>
      )}
    </p>
  );
});

/* ---------- Gõ lại cả bài ---------- */

/** Xóa hết phần đã gõ nên cần bấm hai lần: lần đầu nút mở ra thành chữ, lần sau mới xóa. */
function Restart({ disabled, onRestart }: { disabled: boolean; onRestart: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      aria-label="Gõ lại cả bài"
      title="Gõ lại cả bài"
      disabled={disabled}
      onPointerDown={(e) => e.preventDefault()}
      onClick={(e) => {
        if (e.detail > 1) return;
        if (armed) onRestart();
        setArmed(!armed);
      }}
      className={`lift flex h-10 items-center rounded-full border px-[11px] text-[14px] font-normal whitespace-nowrap disabled:pointer-events-none disabled:opacity-35 ${armed ? 'border-gold bg-gold-soft text-ink' : 'border-line-2 bg-white/60 text-ink-2 hover:text-bronze'}`}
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
        <path d="M4 4.5v9M14 4.5 7.5 9l6.5 4.5Z" />
      </svg>
      <span
        className={`grid transition-[grid-template-columns] duration-300 ${armed ? 'grid-cols-[1fr]' : 'grid-cols-[0fr]'}`}
      >
        <span className="overflow-hidden">
          <span className="pr-1.5 pl-2">Gõ lại cả bài</span>
        </span>
      </span>
    </button>
  );
}

/* ---------- Khung chính ---------- */

export function Reciter({
  essay,
  paper = true,
  onProgress,
}: {
  essay: Doc;
  /** Trang giấy hiện dần phần đã gõ. */
  paper?: boolean;
  onProgress?: (pos: number[], at: number) => void;
}) {
  const [s, setS] = useState(() => getRecite(essay));
  const sound = useSound();
  const [shake, setShake] = useState(0);
  const [focused, setFocused] = useState(false);
  const live = useRef(s);
  const input = useRef<HTMLInputElement>(null);
  const seen = useRef('');
  const backspaceAt = useRef(0);
  const page = useRef<HTMLDivElement>(null);

  const done = isDone(essay, s);
  const pos = s.pos[s.at];
  const p = essay.paragraphs[s.at];
  const pct = Math.floor((typedWords(s) / totalWords(essay)) * 100);

  const update = (next: Recite) => {
    if (next === live.current) return;
    live.current = next;
    setS(next);
    saveRecite(essay, next);
  };
  useEffect(() => onProgress?.(s.pos, s.at), [s.pos, s.at, onProgress]);
  const focus = () => input.current?.focus({ preventScroll: true });
  const change = (next: Recite) => {
    update(next);
    focus();
  };

  const type = (c: string, soft: boolean) => {
    const before = live.current;
    const [next, hit] = press(essay, before, c, soft);
    if (hit === 'none') return;
    if (hit === 'bad') setShake((x) => x + 1);
    if (sound) {
      if (hit === 'bad') playMiss();
      else playNote(before.pos[before.at], before.typed);
    }
    update(next);
  };

  /** So với lần trước để biết ký tự mới; bàn phím điện thoại và bộ gõ đều đi qua đây. */
  const onInput = (el: HTMLInputElement, composing: boolean) => {
    if (essay.vi) return onVietnamese(el);
    const now = el.value;
    const old = seen.current;
    let k = 0;
    while (k < old.length && k < now.length && old[k] === now[k]) k++;
    const soft = k < old.length || performance.now() - backspaceAt.current < 80;
    for (const c of now.slice(k)) type(c, soft);
    if (composing) seen.current = now;
    else {
      el.value = '';
      seen.current = '';
    }
  };

  /**
   * Bộ gõ tiếng Việt thêm dấu bằng cách xóa rồi viết lại. So phần chữ không dấu nên gõ có dấu
   * hay không dấu đều được, và chữ viết lại không bị tính hai lần.
   */
  const erased = useRef({ text: '', at: 0 });
  const onVietnamese = (el: HTMLInputElement) => {
    const now = bare(el.value);
    let old = seen.current;
    const t = performance.now();
    if (now.length < old.length && old.startsWith(now)) {
      if (t - erased.current.at > 100) erased.current.text = old;
      erased.current.at = t;
      seen.current = now;
      return;
    }
    if (t - erased.current.at < 100) {
      // đang viết lại phần vừa xóa (có thể từng chữ một): chờ tới khi dài bằng lúc trước
      if (erased.current.text.startsWith(now) && now.length < erased.current.text.length) {
        erased.current.at = t;
        seen.current = now;
        return;
      }
      old = erased.current.text;
    }
    erased.current.at = 0;
    let k = 0;
    while (k < old.length && k < now.length && old[k] === now[k]) k++;
    for (const c of now.slice(k)) type(c, k < old.length);
    seen.current = now;
    if (/\s$/.test(el.value)) {
      el.value = '';
      seen.current = '';
    }
  };

  useEffect(() => {
    focus();
    const onKey = (e: globalThis.KeyboardEvent) => {
      const t = e.target;
      if (e.ctrlKey || e.metaKey || e.altKey || t === input.current) return;
      if (
        t instanceof HTMLElement &&
        t.closest('button, a') &&
        (e.key === 'Enter' || e.key === ' ')
      )
        return;
      if (e.key.length === 1) focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // bài văn cuộn theo chữ đang gõ
  useEffect(() => {
    const box = page.current;
    const caret = box?.querySelector<HTMLElement>('[data-caret]');
    if (box && caret) box.scrollTo({ top: caret.offsetTop - box.clientHeight * 0.6 });
  }, [pos, s.at]);

  const word = p.words[pos];

  return (
    <div className="pt-7">
      {/* tiến độ */}
      <div className="flex items-end gap-5">
        <div className="flex flex-1 gap-1.5 pb-2">
          {essay.paragraphs.map((q, k) => (
            <button
              key={k}
              type="button"
              aria-label={q.cue}
              title={q.cue}
              aria-current={k === s.at && !done ? 'step' : undefined}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => change(goTo(live.current, k))}
              className="group h-8 min-w-0"
              style={{ flexGrow: q.words.length, flexBasis: 0 }}
            >
              <span className="block h-1.5 overflow-hidden rounded-full bg-ink/10 transition-[height] duration-200 group-hover:h-3 group-aria-[current]:h-2.5">
                <span
                  className="block h-full rounded-full bg-gold transition-[width] duration-300"
                  style={{ width: `${(s.pos[k] / q.words.length) * 100}%` }}
                />
              </span>
            </button>
          ))}
        </div>
        <p className="w-[84px] text-right text-[34px] leading-none tracking-[-0.03em] text-bronze tabular-nums sm:w-[104px] sm:text-[44px]">
          {pct}
          <span className="text-[0.5em] text-ink-3">%</span>
        </p>
      </div>

      {/* phím đàn */}
      {done ? (
        <div className="rise mt-3 flex flex-wrap items-center justify-center gap-6 rounded-[26px] border border-line-2 bg-white px-6 py-7">
          <Dial pct={accuracy(s)} />
          <Button tone="line" onClick={() => change(blank(essay, s.level))}>
            Làm lại
          </Button>
          {s.level === 1 && <Button onClick={() => change(blank(essay, 2))}>Khó hơn</Button>}
        </div>
      ) : (
        <div className="sticky top-16 z-10 -mx-5 bg-paper px-5 pt-1 pb-3 sm:static sm:mx-0 sm:p-0 sm:pt-3">
          <div
            onPointerDown={(e) => {
              e.preventDefault();
              focus();
            }}
            className={`relative cursor-text overflow-hidden rounded-[26px] border bg-white transition-[border-color,box-shadow] duration-300 ${focused ? 'border-gold shadow-[0_24px_50px_-32px_rgb(176_122_34/0.7)]' : 'border-line-2 hover:border-gold'}`}
          >
            <div key={shake} className={shake ? 'shake' : ''}>
              {word && <Lane key={s.at} p={p} pos={pos} s={s} />}
              {!word && (
                <div className="grid h-[72px] place-items-center text-ok sm:h-24">
                  <svg viewBox="0 0 16 16" width="26" height="26" aria-hidden>
                    <path
                      d="m3 8.5 3.4 3.4L13 5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </div>
            <input
              ref={input}
              aria-label="Gõ từ tiếp theo"
              className="absolute bottom-0 left-1/4 h-6 w-10 text-[16px] opacity-0 outline-none"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onPaste={(e) => e.preventDefault()}
              onDrop={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if (e.key === 'Backspace') backspaceAt.current = performance.now();
                if (e.key === 'Tab' && !e.shiftKey && word && !live.current.peek) {
                  e.preventDefault();
                  update({ ...live.current, peek: true });
                }
              }}
              onInput={(e) =>
                onInput(e.currentTarget, (e.nativeEvent as InputEvent).isComposing ?? false)
              }
              onCompositionEnd={(e) => {
                if (essay.vi) return;
                e.currentTarget.value = '';
                seen.current = '';
              }}
            />
          </div>
        </div>
      )}

      {!done && (
        <div className="mt-2 flex justify-end sm:mt-5">
          <div className="flex gap-2">
            <Tool
              label="Chữ cái đầu"
              pressed={s.level === 1}
              onClick={() => change({ ...live.current, level: live.current.level === 1 ? 2 : 1 })}
            >
              <path d="M2 13.5 5.7 4.5l3.7 9M3.3 10.5h4.8M11.5 13.5h4.5" />
            </Tool>
            <Tool label="Xem từ này (Tab)" onClick={() => change({ ...live.current, peek: true })}>
              <path d="M1.5 9S4.2 4 9 4s7.5 5 7.5 5-2.7 5-7.5 5S1.5 9 1.5 9Z" />
              <circle cx="9" cy="9" r="2.1" />
            </Tool>
            <Tool
              label="Gõ lại đoạn"
              // nháy đúp không được xóa lây sang đoạn trước
              onClick={(e) => e.detail < 2 && change(redoLast(live.current))}
            >
              <path d="M3.5 9a5.5 5.5 0 1 0 1.8-4.1M5.5 2v3.2h3.2" />
            </Tool>
            <Restart
              disabled={typedWords(s) === 0}
              onRestart={() => change(blank(essay, live.current.level))}
            />
            <SoundToggle onToggle={focus} />
          </div>
        </div>
      )}

      {/* trang giấy */}
      {paper && (
        <div
          ref={page}
          onClick={() => !window.getSelection()?.toString() && focus()}
          style={
            done
              ? undefined
              : {
                  maskImage:
                    'linear-gradient(transparent, #000 22px, #000 calc(100% - 22px), transparent)',
                }
          }
          className={`relative mt-2 text-[17px] leading-[1.85] text-pretty sm:mt-3 sm:text-[18px] ${done ? '' : 'h-[max(240px,calc(100dvh-440px))] overflow-y-auto scroll-smooth'}`}
        >
          <div className="mx-auto max-w-3xl pt-6 pb-10">
            {essay.paragraphs.map((q, k) =>
              s.pos[k] > 0 || (k === s.at && !done) ? (
                <Written
                  key={k}
                  p={q}
                  count={s.pos[k]}
                  slips={s.slips[k]}
                  partial={
                    k === s.at && !done
                      ? s.typed > 0 && word
                        ? word.chars.slice(0, s.typed)
                        : ''
                      : null
                  }
                />
              ) : null,
            )}
          </div>
        </div>
      )}
    </div>
  );
}
