import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Arrow } from '@/components/Lines';
import { sections, TOTAL_POINTS } from './bank';
import { newMock } from './build';
import { mockPoints } from './points';
import { getMocks, saveMock } from './store';
import { Button, num } from './ui';

const day = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Asia/Ho_Chi_Minh',
});

export function MockPanel() {
  const go = useNavigate();
  const [mocks] = useState(getMocks);
  const open = mocks.filter((m) => !m.submitted).at(-1);
  const finished = mocks.filter((m) => m.submitted);
  const past = finished.slice(-10);
  const mean = finished.reduce((t, m) => t + mockPoints(m), 0) / (finished.length || 1);
  const showMean = finished.length > 1;

  const start = () => {
    const m = newMock();
    saveMock(m);
    go(`/bas/thi-thu/${m.id}`);
  };

  return (
    <div>
      <ul className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
        {sections.map((s) => (
          <li key={s.n} className="lift rounded-2xl border border-line-2 bg-white p-5 sm:p-6">
            <p className="text-[14px] text-ink-2">{s.name}</p>
            <p className="mt-4 flex items-baseline justify-between">
              <span className="text-[40px] leading-none">{s.count}</span>
              <span className="text-[15px] text-bronze">{num(s.points)}đ</span>
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex justify-end gap-3">
        {open && (
          <Button
            tone="line"
            className="flex-1 sm:flex-none"
            onClick={() => go(`/bas/thi-thu/${open.id}`)}
          >
            Tiếp tục
          </Button>
        )}
        <Button className="flex-1 sm:flex-none" onClick={start}>
          Bắt đầu <Arrow />
        </Button>
      </div>

      {past.length > 0 && (
        <div className="mt-12 flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-14">
          {showMean && (
            <div className="shrink-0">
              <p className="leading-none tracking-[-0.03em]">
                <span className="text-[64px] text-bronze">{num(mean)}</span>
                <span className="text-[24px] text-ink-3">/{TOTAL_POINTS}</span>
              </p>
              <p className="mt-3 text-[14px] text-ink-2">Trung bình {finished.length} lượt</p>
            </div>
          )}
          <ol className="flex flex-1 items-end gap-2 sm:gap-3" aria-label="Các lần thi thử">
            {past.map((m, i) => {
              const p = mockPoints(m);
              const date = day.format(m.at);
              const repeated = i > 0 && day.format(past[i - 1].at) === date;
              return (
                <li key={m.id} className="max-w-20 min-w-0 flex-1">
                  <Link
                    to={`/bas/thi-thu/${m.id}`}
                    aria-label={`${num(p)}/${TOTAL_POINTS}, ${date}`}
                    className="group block text-center transition duration-300 hover:-translate-y-1 hover:text-bronze"
                  >
                    <span className="text-[15px] font-normal">{num(p)}</span>
                    <span className="relative mt-2 flex h-28 items-end rounded-lg bg-paper-2">
                      <span
                        className="block w-full rounded-lg bg-gold/70 transition-colors group-hover:bg-gold"
                        style={{ height: `${(p / TOTAL_POINTS) * 100}%` }}
                      />
                      {showMean && (
                        <span
                          className="absolute inset-x-0 border-t border-dashed border-ink/60"
                          style={{ bottom: `${(mean / TOTAL_POINTS) * 100}%` }}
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
      )}
    </div>
  );
}
