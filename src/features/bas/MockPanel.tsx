import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Arrow } from '@/components/Lines';
import { Scores } from '@/components/Scores';
import { sections, TOTAL_POINTS } from './bank';
import { newMock } from './build';
import { mockPoints } from './points';
import { getMocks, saveMock } from './store';
import { Button, num } from './ui';

export function MockPanel() {
  const go = useNavigate();
  const [mocks] = useState(getMocks);
  const open = mocks.filter((m) => !m.submitted).at(-1);
  const finished = mocks.filter((m) => m.submitted);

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

      <Scores
        total={TOTAL_POINTS}
        attempts={finished.map((m) => ({
          id: m.id,
          at: m.at,
          score: mockPoints(m),
          to: `/bas/thi-thu/${m.id}`,
        }))}
      />
    </div>
  );
}
