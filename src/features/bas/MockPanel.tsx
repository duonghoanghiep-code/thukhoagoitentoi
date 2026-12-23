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
  const past = mocks.filter((m) => m.submitted).slice(-10);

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
        <ol className="mt-12 flex items-end gap-2 sm:gap-3" aria-label="Các lần thi thử">
          {past.map((m) => {
            const p = mockPoints(m);
            return (
              <li key={m.id} className="max-w-20 min-w-0 flex-1">
                <Link
                  to={`/bas/thi-thu/${m.id}`}
                  className="group block text-center transition duration-300 hover:-translate-y-1 hover:text-bronze"
                >
                  <span className="text-[15px] font-normal">{num(p)}</span>
                  <span className="mt-2 flex h-28 items-end overflow-hidden rounded-lg bg-paper-2">
                    <span
                      className="block w-full rounded-lg bg-gold/70 transition-colors group-hover:bg-gold"
                      style={{ height: `${(p / TOTAL_POINTS) * 100}%` }}
                    />
                  </span>
                  <span className="mt-2 block text-[12px] text-ink-2">{day.format(m.at)}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
