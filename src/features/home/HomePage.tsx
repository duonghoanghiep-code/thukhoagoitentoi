import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarClock,
  GraduationCap,
  Hourglass,
  Snowflake,
  Sparkles,
} from 'lucide-react';
import { Flame } from '@/components/Flame';
import { Badge, Button, Card, ProgressBar, ProgressRing } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { subjects } from '@/content/subjects';
import { greeting } from '@/lib/format';
import { msUntilDayEnds } from '@/lib/studyDay';
import { appConfig } from '@/lib/appConfig';

function useCountdown() {
  const [ms, setMs] = useState(() => msUntilDayEnds());
  useEffect(() => {
    const t = setInterval(() => setMs(msUntilDayEnds()), 30_000);
    return () => clearInterval(t);
  }, []);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return { h, m, atRisk: h < 24 - appConfig.streak.atRiskFromHour + appConfig.dayStartHour };
}

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const rise = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' as const } },
};

function useRingSize() {
  const [size, setSize] = useState(() =>
    window.matchMedia('(min-width: 640px)').matches ? 132 : 100,
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const on = () => setSize(mq.matches ? 132 : 100);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return size;
}

function StreakHero() {
  const { profile } = useAuth();
  const { h, m, atRisk } = useCountdown();
  // Phase 5 wires these to real data.
  const streak = 0;
  const done = 0;
  const goal = profile?.daily_goal ?? 20;
  const freezes = 0;
  const lit = done >= goal;
  const ringSize = useRingSize();

  return (
    <Card className="relative overflow-hidden p-6 sm:p-8">
      <div className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-amber-300/25 blur-3xl dark:bg-amber-500/10" />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-5 sm:contents">
          <ProgressRing
            value={done / goal}
            size={ringSize}
            stroke={8}
            label={`Đã ôn ${done}/${goal} lượt hôm nay`}
          >
            <Flame size={ringSize / 2} lit={lit} />
          </ProgressRing>
          <div className="sm:hidden">
            <p className="text-sm text-ink-3">Chuỗi ngày học</p>
            <p className="num text-4xl font-light tracking-tight">
              {streak}
              <span className="ml-1.5 text-lg text-ink-2">ngày</span>
            </p>
          </div>
        </div>
        <div className="flex-1">
          <div className="hidden sm:block">
            <p className="text-sm text-ink-3">Chuỗi ngày học</p>
            <p className="num mt-1 text-5xl font-light tracking-tight">
              {streak}
              <span className="ml-2 text-xl text-ink-2">ngày</span>
            </p>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge tone="neutral">
              <Snowflake className="size-3.5 text-ice" /> {freezes} lượt đóng băng
            </Badge>
            <Badge tone="neutral">
              Hôm nay: {done}/{goal} lượt ôn
            </Badge>
            {atRisk && !lit && (
              <Badge>
                <Hourglass className="size-3.5" /> Còn {h} giờ {m} phút đến 01:00
              </Badge>
            )}
          </div>
          <p className="mt-4 max-w-md text-[15px] text-ink-2">
            {lit
              ? 'Ngọn lửa hôm nay đã cháy. Hẹn bạn ngày mai!'
              : `Ôn đủ ${goal} lượt trước 01:00 để thắp lửa hôm nay. Cứ 7 ngày liền, bạn nhận thêm 1 lượt đóng băng.`}
          </p>
        </div>
        <Link to="/hoc-tap" className="sm:self-center">
          <Button size="lg" className="w-full sm:w-auto">
            Bắt đầu ôn <ArrowRight className="size-4" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}

function MiniHeatmap() {
  const weeks = 26;
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base">Lịch học</h2>
        <Link to="/streak" className="text-sm text-ink-3 hover:text-ink">
          Xem tất cả
        </Link>
      </div>
      <div className="overflow-x-auto pb-1">
        <div
          className="grid w-max grid-flow-col gap-[3px]"
          style={{ gridTemplateRows: 'repeat(7, 13px)', gridAutoColumns: '13px' }}
          aria-label={`Lịch học ${weeks} tuần gần nhất — chưa có dữ liệu`}
        >
          {Array.from({ length: weeks * 7 }).map((_, i) => (
            <span key={i} className="rounded-[3px] bg-sunken" />
          ))}
        </div>
      </div>
      <p className="mt-3 text-sm text-ink-3">
        Mỗi ô là một ngày học. Ô sẽ đậm dần khi bạn ôn nhiều hơn.
      </p>
    </Card>
  );
}

function CgpaCard() {
  const { profile } = useAuth();
  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-center gap-2 text-ink-3">
        <GraduationCap className="size-4.5" />
        <span className="text-sm">Kết quả học tập</span>
      </div>
      <p className="num mt-3 text-4xl font-light">—</p>
      <p className="mt-1 text-sm text-ink-2">
        Mục tiêu CGPA:{' '}
        <span className="num text-ink">
          {profile?.target_cgpa?.toLocaleString('vi-VN', { minimumFractionDigits: 2 }) ??
            'chưa đặt'}
        </span>
      </p>
      <p className="mt-4 flex-1 text-[15px] text-ink-2">
        Nhập điểm các học phần, web sẽ tự tính GPA, CGPA và cho biết bạn cần bao nhiêu điểm để đạt
        mục tiêu.
      </p>
      <Link to="/tracking" className="mt-5">
        <Button variant="secondary" className="w-full">
          Mở Tracking
        </Button>
      </Link>
    </Card>
  );
}

function SubjectsStrip() {
  const { profile } = useAuth();
  const active = new Set(profile?.active_subjects ?? []);
  const ordered = [...subjects].sort(
    (a, b) => Number(active.has(b.slug)) - Number(active.has(a.slug)),
  );
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg">Tiến độ các môn</h2>
        <Link to="/hoc-tap" className="text-sm text-ink-3 hover:text-ink">
          Tất cả môn
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ordered.map((s) => (
          <Link key={s.slug} to={`/hoc-tap/${s.slug}`} className="group">
            <Card className="h-full p-5 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-card">
              <div className="flex items-start justify-between">
                <span
                  className="grid size-11 place-items-center rounded-xl text-xl"
                  style={{ background: `linear-gradient(135deg, ${s.tone.from}, ${s.tone.to})` }}
                >
                  {s.emoji}
                </span>
                {active.has(s.slug) && <Badge>Đang học</Badge>}
              </div>
              <p className="mt-4 font-normal">{s.code}</p>
              <p className="truncate text-sm text-ink-3">
                {s.name === s.code ? 'Nội dung đang biên soạn' : s.name}
              </p>
              <div className="mt-4 space-y-1.5">
                <ProgressBar value={0} color={s.tone.to} />
                <p className="num flex justify-between text-xs text-ink-3">
                  <span>Thành thạo 0%</span>
                  <span>0 thẻ đến hạn</span>
                </p>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function HomePage() {
  const { profile } = useAuth();
  const today = new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date());
  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-8">
      <motion.header variants={rise}>
        <p className="flex items-center gap-2 text-sm text-ink-3 first-letter:uppercase">
          <CalendarClock className="size-4" />{' '}
          <span className="first-letter:uppercase">{today}</span>
        </p>
        <h1 className="mt-2 text-[30px] sm:text-[38px]">
          {greeting()},{' '}
          <span className="text-amber-700 dark:text-amber-300">{profile?.display_name}</span>
        </h1>
      </motion.header>

      <motion.div variants={rise}>
        <StreakHero />
      </motion.div>

      <motion.div variants={rise} className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <CgpaCard />
        <Card className="p-6">
          <div className="flex items-center gap-2 text-ink-3">
            <Sparkles className="size-4.5" />
            <span className="text-sm">Hôm nay cần ôn</span>
          </div>
          <p className="num mt-3 text-4xl font-light">0 thẻ</p>
          <p className="mt-4 text-[15px] text-ink-2">
            Hệ thống lặp lại ngắt quãng sẽ tự xếp lịch: thẻ bạn sắp quên được đưa lên trước, thẻ đã
            thuộc giãn dần ra. Khi các môn có nội dung, danh sách hôm nay sẽ hiện ở đây.
          </p>
        </Card>
      </motion.div>

      <motion.div variants={rise}>
        <SubjectsStrip />
      </motion.div>

      <motion.div variants={rise}>
        <MiniHeatmap />
      </motion.div>
    </motion.div>
  );
}
