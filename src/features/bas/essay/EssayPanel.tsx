import { useState } from 'react';
import { Link } from 'react-router-dom';
import { essays } from './essays';
import { accuracy, getRecite, isDone, totalWords, typedWords } from './recite';

/** Vạch tiến độ chia theo đoạn, độ dài theo số từ. */
export function EssayPanel({ recite }: { recite: boolean }) {
  const [states] = useState(() => essays.map(getRecite));
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {essays.map((e, i) => {
        const s = states[i];
        const typed = typedWords(s);
        const done = isDone(e, s);
        return (
          <li key={e.n}>
            <Link
              to={`/bas/essay/${e.n}${recite ? '?che-do=thuoc' : ''}`}
              className="lift flex h-44 flex-col justify-between rounded-[26px] border border-line-2 bg-white p-6"
            >
              <span className="flex items-start justify-between">
                <span className="text-[44px] leading-none tracking-[-0.03em] text-bronze">
                  {e.n}
                </span>
                {typed > 0 && (
                  <span className={`text-[15px] font-normal ${done ? 'text-ok' : 'text-ink-2'}`}>
                    {done ? accuracy(s) : Math.floor((typed / totalWords(e)) * 100)}%
                  </span>
                )}
              </span>
              <span>
                <span className="text-[18px]">{e.topic}</span>
                <span className="mt-3 flex gap-1" aria-hidden>
                  {e.paragraphs.map((p, k) => (
                    <span
                      key={k}
                      className="h-[3px] overflow-hidden rounded-full bg-ink/10"
                      style={{ flexGrow: p.words.length }}
                    >
                      <span
                        className={`block h-full ${done ? 'bg-ok' : 'bg-gold'}`}
                        style={{ width: `${(s.pos[k] / p.words.length) * 100}%` }}
                      />
                    </span>
                  ))}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
