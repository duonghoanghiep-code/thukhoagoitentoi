import { Link } from 'react-router-dom';
import { num } from '@/features/bas/ui';

const day = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Asia/Ho_Chi_Minh',
});

export type Attempt = { id: string; at: number; score: number; to: string };

/** Điểm trung bình và cột điểm 10 lần thi gần nhất, bấm vào cột để xem lại bài. */
export function Scores({ attempts, total }: { attempts: Attempt[]; total: number }) {
  const past = attempts.slice(-10);
  const mean = attempts.reduce((t, a) => t + a.score, 0) / (attempts.length || 1);
  const showMean = attempts.length > 1;
  if (!past.length) return null;
  return (
    <div className="mt-12 flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-14">
      {showMean && (
        <div className="shrink-0">
          <p className="leading-none tracking-[-0.03em]">
            <span className="text-[64px] text-bronze">{num(mean)}</span>
            <span className="text-[24px] text-ink-3">/{total}</span>
          </p>
          <p className="mt-3 text-[14px] text-ink-2">Trung bình {attempts.length} lượt</p>
        </div>
      )}
      <ol className="flex flex-1 items-end gap-2 sm:gap-3" aria-label="Các lần thi thử">
        {past.map((a, i) => {
          const date = day.format(a.at);
          const repeated = i > 0 && day.format(past[i - 1].at) === date;
          return (
            <li key={a.id} className="max-w-20 min-w-0 flex-1">
              <Link
                to={a.to}
                aria-label={`${num(a.score)}/${total}, ${date}`}
                className="group block text-center transition duration-300 hover:-translate-y-1 hover:text-bronze"
              >
                <span className="text-[15px] font-normal">{num(a.score)}</span>
                <span className="relative mt-2 flex h-28 items-end rounded-lg bg-paper-2">
                  <span
                    className="block w-full rounded-lg bg-gold/70 transition-colors group-hover:bg-gold"
                    style={{ height: `${(a.score / total) * 100}%` }}
                  />
                  {showMean && (
                    <span
                      className="absolute inset-x-0 border-t border-dashed border-ink/60"
                      style={{ bottom: `${(mean / total) * 100}%` }}
                    />
                  )}
                </span>
                <span
                  className={`mt-2 flex justify-center text-[12px] whitespace-nowrap text-ink-2 ${repeated ? 'invisible' : ''}`}
                >
                  {date}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
