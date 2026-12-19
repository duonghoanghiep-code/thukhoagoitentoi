import { Award, Snowflake } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Flame } from '@/components/Flame';
import { Card } from '@/components/ui';
import { appConfig } from '@/lib/appConfig';

export function StreakPage() {
  const tiers = [...appConfig.streak.freezeCapacity].reverse();
  return (
    <>
      <PageHeader eyebrow="Streak" title="Chuỗi ngày học">
        Ngày học bắt đầu lúc 01:00. Học đủ mục tiêu tối thiểu mỗi ngày để giữ lửa.
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ['Streak hiện tại', '0'],
          ['Dài nhất', '0'],
          ['Tổng ngày đã học', '0'],
        ].map(([label, v]) => (
          <Card key={label} className="p-5">
            <p className="text-sm text-ink-3">{label}</p>
            <p className="num mt-1 text-3xl font-light">{v}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center gap-2">
            <Snowflake className="size-5 text-ice" />
            <h2 className="text-lg">Đóng băng streak</h2>
          </div>
          <p className="mt-2 text-[15px] text-ink-2">
            Cứ {appConfig.streak.daysPerFreeze} ngày học liền, bạn nhận 1 lượt đóng băng. Lỡ một
            ngày, lượt đóng băng tự giữ streak cho bạn. Streak càng dài, giữ được càng nhiều lượt.
          </p>
          <ul className="mt-4 divide-y divide-line">
            {tiers.map((t, i) => {
              const next = tiers[i + 1];
              const range = next
                ? `${t.minStreak}–${next.minStreak - 1} ngày`
                : `từ ${t.minStreak} ngày`;
              return (
                <li key={t.minStreak} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-ink-2">{range}</span>
                  <span className="flex gap-1">
                    {Array.from({ length: 4 }).map((_, k) => (
                      <Snowflake
                        key={k}
                        className={`size-4 ${k < t.capacity ? 'text-ice' : 'text-line-strong'}`}
                      />
                    ))}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-2">
            <Award className="size-5 text-amber-600" />
            <h2 className="text-lg">Mốc kỷ niệm</h2>
          </div>
          <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-7 lg:grid-cols-4 xl:grid-cols-7">
            {appConfig.streak.milestones.map((m) => (
              <div key={m} className="flex flex-col items-center gap-1 rounded-xl bg-sunken py-3">
                <Flame size={28} lit={false} />
                <span className="num text-sm text-ink-2">{m}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
