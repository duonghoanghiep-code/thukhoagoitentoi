import { useEffect, useMemo, useRef, type KeyboardEvent } from 'react';
import type { Choice, Gap, Question, Short, TrueFalse } from './bank';
import {
  compareShort,
  GAP_LIMIT,
  gapCorrect,
  score,
  suggestMark,
  wordCount,
  type Piece,
} from './grade';
import { playTyping } from './sound';
import { useCourse } from './course';
import type { Table } from './weapon';
import { Check, Cross, Dial, Rich, Seal, Segmented } from './ui';

export type ViewProps<Q extends Question = Question> = {
  q: Q;
  value: string;
  onChange: (v: string) => void;
  /** Enter trong ô điền từ, Ctrl/⌘ + Enter trong ô tự luận. */
  onSubmit?: () => void;
  shown: boolean;
  mark?: number;
  onMark: (m: number | undefined) => void;
  autoFocus?: boolean;
  /** Đề nhiều câu trên một trang: chữ nhỏ hơn. */
  compact?: boolean;
};

const RIGHT = 'border-ok bg-ok-soft';
const WRONG = 'border-no bg-no-soft';
/** Đáp án của câu làm sai hoặc bỏ trống. Màu xanh chỉ dành cho câu làm đúng. */
const ANSWER = 'border-gold bg-gold-soft/50';
const IDLE = 'border-line-2 bg-white';

/** Dấu kết quả ở cuối câu hỏi: đúng, một nửa, sai (kể cả bỏ trống). */
function Verdict({ value }: { value: number }) {
  const [tone, label] =
    value === 1
      ? ['bg-ok text-white', 'Đúng']
      : value > 0
        ? ['bg-gold text-ink', 'Đúng một nửa']
        : ['bg-no text-white', 'Sai'];
  return (
    <>
      {'\u00a0'}
      <span
        role="img"
        aria-label={label}
        className={`ml-1 inline-grid size-6 place-items-center rounded-full align-middle text-[13px] leading-none font-normal ${tone}`}
      >
        {value === 1 ? <Check /> : value > 0 ? '½' : <Cross />}
      </span>
    </>
  );
}

function Prompt({
  q,
  children,
  compact,
  verdict,
}: {
  q: Question;
  children: React.ReactNode;
  compact?: boolean;
  /** Điểm 0..1, chỉ có sau khi đã chấm. */
  verdict?: number;
}) {
  return (
    <div
      className={
        compact
          ? 'text-[17px] leading-relaxed text-pretty'
          : 'text-[21px] leading-[1.5] text-pretty sm:text-[25px]'
      }
    >
      {q.gv && <Seal className="mr-[0.65em] ml-[0.2em] align-[0.12em]" />}
      {children}
      {verdict !== undefined && <Verdict value={verdict} />}
    </div>
  );
}

function ChoiceView({ q, value, onChange, shown, mark, compact }: ViewProps<Choice>) {
  return (
    <>
      <Prompt q={q} compact={compact} verdict={shown ? score(q, value, mark) : undefined}>
        <Rich text={q.q} />
      </Prompt>
      {q.t && (
        <div className="mt-6 max-w-lg">
          <QuoteTable table={q.t} />
        </div>
      )}
      <div
        role="radiogroup"
        aria-label="ABCDEFGH"
        className={`grid ${compact ? 'mt-5 gap-2' : 'mt-8 gap-3'} ${q.o.length > 4 && q.o.every((o) => o.length < 32) ? 'sm:grid-cols-2' : ''}`}
      >
        {q.o.map((o, i) => {
          const picked = value === String(i);
          const right = shown && picked && i === q.a;
          const answer = shown && !picked && i === q.a;
          const wrong = shown && picked && i !== q.a;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={picked}
              aria-disabled={shown}
              onClick={() => !shown && onChange(String(i))}
              className={`flex w-full items-center gap-4 rounded-2xl border text-left ${shown ? '' : 'lift'} ${compact ? 'px-3.5 py-2.5 text-[15px]' : 'px-4 py-3.5 text-[16px] sm:px-5 sm:py-4'} ${
                right
                  ? RIGHT
                  : wrong
                    ? WRONG
                    : answer
                      ? ANSWER
                      : picked
                        ? 'border-gold bg-gold-soft/60'
                        : `${IDLE} ${shown ? 'text-ink-2' : ''}`
              } ${shown ? 'cursor-default' : ''}`}
            >
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-normal ${
                  right
                    ? 'bg-ok text-white'
                    : wrong
                      ? 'bg-no text-white'
                      : picked || answer
                        ? 'bg-gold text-ink'
                        : 'bg-paper-2 text-ink-2'
                }`}
              >
                {right ? <Check /> : wrong ? <Cross /> : 'ABCDEFGH'[i]}
              </span>
              <span>
                <Rich text={o} />
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

function TrueFalseView({ q, value, onChange, shown, mark, compact }: ViewProps<TrueFalse>) {
  return (
    <>
      <Prompt q={q} compact={compact} verdict={shown ? score(q, value, mark) : undefined}>
        <Rich text={q.q} />
      </Prompt>
      <div
        role="radiogroup"
        aria-label="TRUE FALSE"
        className={`grid grid-cols-2 gap-3 ${compact ? 'mt-5' : 'mt-10 sm:gap-4'}`}
      >
        {(['T', 'F'] as const).map((k) => {
          const picked = value === k;
          const correct = (k === 'T') === q.a;
          const right = shown && picked && correct;
          const wrong = shown && picked && !correct;
          const answer = shown && !picked && correct;
          return (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={picked}
              aria-disabled={shown}
              onClick={() => !shown && onChange(k)}
              className={`flex items-center justify-center gap-3 rounded-2xl border tracking-[0.08em] ${shown ? '' : 'lift'} ${compact ? 'h-12 text-[14px]' : 'h-24 text-[18px] sm:h-32 sm:text-[22px]'} ${
                right
                  ? `${RIGHT} text-ok`
                  : wrong
                    ? `${WRONG} text-no`
                    : answer
                      ? `${ANSWER} text-bronze`
                      : picked
                        ? 'border-gold bg-gold-soft/60'
                        : `${IDLE} ${shown ? 'text-ink-3' : ''}`
              } ${shown ? 'cursor-default' : ''}`}
            >
              {k === 'T' ? 'TRUE' : 'FALSE'}
              {right && <Check />}
              {wrong && <Cross />}
            </button>
          );
        })}
      </div>
    </>
  );
}

function GapView({
  q,
  value,
  onChange,
  onSubmit,
  shown,
  mark,
  onMark,
  autoFocus,
  compact,
}: ViewProps<Gap>) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) input.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  const [before, after] = q.q.split('____');
  const words = wordCount(value);
  const over = q.s === 3 && words > GAP_LIMIT;
  const exact = gapCorrect(q, value);
  const ok = mark !== undefined ? mark === 1 : exact;
  const display = ok ? value.trim() : q.a[0];
  const others = q.a.filter((a) => a.toLowerCase() !== display.toLowerCase());
  // dấu câu dính liền chỗ trống không được rớt xuống dòng
  const tail = after.match(/^[^\s\w]+/)?.[0] ?? '';

  return (
    <>
      <Prompt q={q} compact={compact || !!q.p} verdict={shown ? score(q, value, mark) : undefined}>
        <span className={compact ? 'leading-[2.1]' : 'leading-[1.9]'}>
          <Rich text={before} />
          <span className="whitespace-nowrap">
            {shown ? (
              <>
                {value.trim() && !ok && (
                  <span className="mr-2 text-no line-through decoration-1">{value.trim()}</span>
                )}
                <span
                  className={`border-b-[1.5px] px-1 font-normal ${ok ? 'border-ok text-ok' : 'border-gold text-bronze'}`}
                >
                  {display}
                </span>
              </>
            ) : (
              <input
                ref={input}
                value={value}
                onChange={(e) => {
                  playTyping(value, e.target);
                  onChange(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    onSubmit?.();
                  }
                }}
                aria-label={`${before} … ${after}`}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                style={{ width: `min(${Math.max(11, value.length * 1.15 + 2)}ch, 72vw)` }}
                className={`rounded-none border-0 border-b-[1.5px] bg-transparent px-1 text-center font-normal outline-none transition-colors ${over ? 'border-no text-no' : 'border-line-2 hover:border-gold focus:border-gold'}`}
              />
            )}
            {tail}
          </span>
          <Rich text={after.slice(tail.length)} />
        </span>
      </Prompt>
      {!shown && over && (
        <p className="mt-3 text-[14px] text-no" role="status">
          {words}/{GAP_LIMIT} từ
        </p>
      )}
      {shown && (others.length > 0 || (value.trim() && !exact)) && (
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          {others.length > 0 && <p className="text-[15px] text-ink-2">/ {others.join(' / ')}</p>}
          {value.trim() && !exact && (
            <button
              type="button"
              aria-pressed={ok}
              onClick={() => onMark(ok ? undefined : 1)}
              className="lift rounded-full border border-line-2 px-3.5 py-1.5 text-[13px] text-ink-2 hover:text-ink aria-pressed:border-ok aria-pressed:text-ok"
            >
              Tính đúng
            </button>
          )}
        </div>
      )}
    </>
  );
}

function Marked({ pieces }: { pieces: Piece[] }) {
  return (
    <>
      {pieces.map((p, i) =>
        p.hit ? (
          <mark key={i} className="rounded-[4px] bg-gold-soft px-0.5 text-ink">
            {p.text}
          </mark>
        ) : (
          p.text
        ),
      )}
    </>
  );
}

function ShortView({
  q,
  value,
  onChange,
  onSubmit,
  shown,
  mark,
  onMark,
  autoFocus,
  compact,
}: ViewProps<Short>) {
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (autoFocus) area.current?.focus({ preventScroll: true });
  }, [autoFocus]);
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value, shown]);

  const result = useMemo(() => (shown ? compareShort(q.q, q.a, value) : null), [q, value, shown]);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onSubmit?.();
    }
  };

  return (
    <>
      <Prompt q={q} compact={compact} verdict={shown ? score(q, value, mark) : undefined}>
        <Rich text={q.q} />
      </Prompt>
      {!result ? (
        <textarea
          ref={area}
          value={value}
          onChange={(e) => {
            playTyping(value, e.target);
            onChange(e.target.value);
          }}
          onKeyDown={onKey}
          rows={compact ? 3 : 5}
          aria-label={q.q}
          className={`block w-full resize-none rounded-2xl border border-line-2 bg-white leading-relaxed transition-colors outline-none hover:border-gold hover:shadow-[0_14px_28px_-18px_rgb(176_122_34/0.45)] focus:border-gold ${compact ? 'mt-5 p-4 text-[16px]' : 'mt-8 p-5 text-[17px]'}`}
        />
      ) : (
        <>
          <div className={`grid gap-3 sm:gap-4 md:grid-cols-2 ${compact ? 'mt-5' : 'mt-8'}`}>
            {value.trim() && (
              <div className="rounded-2xl border border-line-2 bg-white p-5 text-[16px] leading-relaxed">
                <p className="break-words whitespace-pre-wrap">
                  <Marked pieces={result.mine} />
                </p>
              </div>
            )}
            <div
              className={`rounded-2xl border p-5 text-[16px] border-gold bg-white leading-relaxed ${value.trim() ? '' : 'md:col-span-2'}`}
            >
              <p className="mb-2 text-[13px] text-bronze">Đáp án mẫu</p>
              <p>{value.trim() ? <Marked pieces={result.model} /> : <Rich text={q.a} />}</p>
            </div>
          </div>
          {value.trim() && (
            <div className="mt-5 flex flex-wrap items-center gap-5">
              <Dial pct={result.pct} />
              <Segmented
                small
                label="Tự chấm"
                value={mark ?? suggestMark(result.pct)}
                onChange={onMark}
                options={[
                  { value: 0, label: 'Chưa đạt' },
                  { value: 0.5, label: 'Một nửa' },
                  { value: 1, label: 'Đạt' },
                ]}
              />
            </div>
          )}
        </>
      )}
    </>
  );
}

function QuoteTable({ table, page }: { table: Table; page?: string }) {
  // cột đầu là nhãn của dòng, trừ bảng hai danh sách ngang hàng
  const labelled = table.head[0] === '' || !/^(Myth|Federal|The UK sells)/.test(table.head[0]);
  return (
    <figure className="overflow-hidden rounded-[14px] border border-[#e6cf9f] bg-white/70">
      <div className="overflow-x-auto">
        <table
          lang="en"
          className={`w-full border-collapse text-left text-[13px] leading-[1.55] hyphens-auto sm:text-[14px] sm:leading-[1.6] ${table.head.length > 3 ? 'min-w-[540px]' : ''}`}
        >
          <thead>
            <tr className="bg-[#f3dcab]/70">
              {table.head.map((h, i) => (
                <th
                  key={i}
                  scope="col"
                  className="px-2 py-2.5 align-bottom font-normal text-[#7a500d] first:pl-3 last:pr-3 sm:px-4"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r, k) => (
              <tr
                key={k}
                className="border-t border-[#ecd9b4] align-top transition-colors hover:bg-gold-soft/45"
              >
                {r.map((c, i) =>
                  i === 0 && labelled ? (
                    <th
                      key={i}
                      scope="row"
                      className="py-2.5 pr-2 pl-3 font-normal text-[#8f5f12] sm:min-w-32 sm:pr-3 sm:pl-4"
                    >
                      {c}
                    </th>
                  ) : (
                    <td key={i} className="px-2 py-2.5 first:pl-3 last:pr-3 sm:px-4">
                      {c}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {page && (
        <figcaption className="border-t border-[#ecd9b4] px-4 py-1.5 text-right text-[13px] text-bronze">
          {page}
        </figcaption>
      )}
    </figure>
  );
}

const BOX =
  'rounded-[22px] border border-[#ecd9b4] bg-[linear-gradient(120deg,#fbedcf,#fdf6e8_60%,#fbf3e2)] px-5 py-4 shadow-[0_24px_44px_-36px_rgb(176_122_34/0.6)] sm:px-7 sm:py-6';

function Note({ q }: { q: Question }) {
  const { quotesOf } = useCourse();
  // môn không có đoạn trích: lời giải thích nằm trong khung
  if (!quotesOf)
    return q.x ? (
      <div className={`mt-7 text-[15px] leading-[1.75] text-pretty ${BOX}`}>
        <Rich text={q.x} /> <span className="inline-block text-[13px] text-bronze">{q.ref}</span>
      </div>
    ) : (
      <p className="mt-6 text-[13px] text-bronze">{q.ref}</p>
    );
  const quotes = quotesOf(q.id);
  // nguồn coursebook chưa có đoạn trích thì vẫn ghi số trang
  const rest = quotes.length
    ? (q.ref ?? '')
        .split('; ')
        .filter((r) => r.startsWith('CB') && !quotes.some((x) => x.page === r))
        .join('; ')
    : q.ref;
  return (
    <>
      {(q.x || rest) && (
        <p className="mt-6 max-w-[68ch] text-[15px] leading-relaxed text-ink-2">
          {q.x && <Rich text={q.x} />}{' '}
          {rest && <span className="text-[13px] whitespace-nowrap text-bronze">{rest}</span>}
        </p>
      )}
      {quotes.length > 0 && (
        <div className="mt-5 space-y-5 rounded-[22px] border border-[#ecd9b4] bg-[linear-gradient(120deg,#fbedcf,#fdf6e8_60%,#fbf3e2)] px-3.5 py-4 shadow-[0_24px_44px_-36px_rgb(176_122_34/0.6)] sm:px-7 sm:py-6">
          {quotes.map((x, k) =>
            'table' in x ? (
              <QuoteTable key={k} table={x.table} page={x.page} />
            ) : (
              <blockquote key={k} className="px-1.5 text-[15px] sm:px-0 leading-[1.75] text-pretty">
                {x.text.split(/\*\*(.+?)\*\*/g).map((t, i) =>
                  i % 2 ? (
                    <strong key={i} className="font-normal text-[#8f5f12]">
                      {t}
                    </strong>
                  ) : (
                    t
                  ),
                )}{' '}
                <cite className="text-[13px] whitespace-nowrap text-bronze not-italic">
                  {x.page}
                </cite>
              </blockquote>
            ),
          )}
        </div>
      )}
    </>
  );
}

export function QuestionView(p: ViewProps) {
  const { q } = p;
  return (
    <div>
      {q.i && <p className="mb-3 text-[15px] leading-relaxed text-ink-2">{q.i}</p>}
      {q.c && (
        <ul className="mb-6 space-y-1.5 border-l-2 border-gold-soft pl-4 text-[15px] leading-relaxed text-ink-2">
          {q.c.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
      {(q.s === 1 || q.s === 5) && <ChoiceView {...p} q={q} />}
      {q.s === 2 && <TrueFalseView {...p} q={q} />}
      {(q.s === 3 || q.s === 6) && <GapView {...p} q={q} />}
      {q.s === 4 && <ShortView {...p} q={q} />}
      {p.shown && (
        <div aria-live="polite">
          <span data-note className="block scroll-mb-72" />
          <Note q={q} />
        </div>
      )}
    </div>
  );
}
