import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Flame } from '@/components/Flame';
import { Logo } from '@/components/Logo';
import { ProgressRing } from '@/components/ui';
import { useAuth } from './AuthProvider';

function FloatingCard({
  className,
  delay,
  children,
}: {
  className: string;
  delay: number;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotate: 0 }}
      animate={{ opacity: 1, y: [0, -8, 0] }}
      transition={{
        opacity: { delay, duration: 0.6 },
        y: { delay, duration: 6, repeat: Infinity, ease: 'easeInOut' },
      }}
      className={`absolute rounded-2xl border border-white/50 bg-white/75 p-4 shadow-[0_20px_50px_-20px_rgb(120_60_0/0.45)] backdrop-blur-md dark:border-white/10 dark:bg-[#2a2219]/80 ${className}`}
    >
      {children}
    </motion.div>
  );
}

function BrandPanel() {
  return (
    <aside
      className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12"
      aria-hidden
    >
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_10%_0%,#fde68a_0%,#fbbf24_35%,#d97706_75%,#92400e_100%)] dark:bg-[radial-gradient(120%_90%_at_10%_0%,#7c4a0e_0%,#5a3409_45%,#2a1a08_100%)]" />
      <div className="absolute -right-24 -bottom-24 size-[28rem] rounded-full bg-white/15 blur-3xl" />
      <div className="absolute top-1/3 -left-16 size-72 rounded-full bg-amber-200/40 blur-3xl dark:bg-amber-500/10" />

      <div className="relative">
        <p className="text-sm tracking-[0.2em] text-amber-950/70 uppercase dark:text-amber-100/60">
          Vòng tròn học tập
        </p>
      </div>

      <div className="relative min-h-[320px]">
        <FloatingCard className="top-0 left-0 w-56" delay={0.2}>
          <div className="flex items-center gap-3">
            <Flame size={44} />
            <div>
              <p className="num text-2xl font-medium text-ink">21 ngày</p>
              <p className="text-xs text-ink-3">streak · còn 2 lượt đóng băng</p>
            </div>
          </div>
        </FloatingCard>
        <FloatingCard className="top-24 right-4 w-52" delay={0.45}>
          <div className="flex items-center gap-3">
            <ProgressRing value={0.94} size={54} stroke={5}>
              <span className="num text-xs font-medium">3,94</span>
            </ProgressRing>
            <div>
              <p className="text-sm text-ink">CGPA</p>
              <p className="text-xs text-ink-3">mục tiêu 3,90 ✓</p>
            </div>
          </div>
        </FloatingCard>
        <FloatingCard className="top-52 left-10 w-60" delay={0.7}>
          <p className="text-xs text-ink-3">Hôm nay cần ôn</p>
          <p className="num mt-1 text-xl font-medium text-ink">24 thẻ · ~12 phút</p>
          <div className="mt-3 flex gap-1">
            {[0.9, 0.7, 0.5, 0.85, 0.3, 0.65, 0.95].map((v, i) => (
              <span
                key={i}
                className="h-6 flex-1 rounded"
                style={{ background: `rgb(217 119 6 / ${v})` }}
              />
            ))}
          </div>
        </FloatingCard>
      </div>

      <div className="relative">
        <h2 className="max-w-md text-[40px] leading-[1.1] font-medium text-amber-950 dark:text-amber-50">
          Mỗi ngày một chút,
          <br />
          <span className="font-light">đến ngày tên bạn được xướng lên.</span>
        </h2>
      </div>
    </aside>
  );
}

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { preview } = useAuth();
  return (
    <div className="grain grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <BrandPanel />
      <main id="main" className="relative z-10 flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Logo />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            <h1 className="text-[30px]">{title}</h1>
            {subtitle && <p className="mt-2 text-ink-2">{subtitle}</p>}
            {preview && (
              <p className="mt-4 rounded-xl border border-amber-300/60 bg-accent-soft px-3.5 py-2.5 text-sm text-amber-900 dark:text-amber-200">
                Chế độ xem thử: chưa kết nối Supabase, dữ liệu chỉ lưu trên trình duyệt này. Nhập
                bất kỳ thông tin nào để vào xem giao diện.
              </p>
            )}
            <div className="mt-8">{children}</div>
          </motion.div>
        </div>
        {footer && <div className="text-center text-sm text-ink-2">{footer}</div>}
      </main>
    </div>
  );
}
