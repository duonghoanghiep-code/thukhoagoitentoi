import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, FileSpreadsheet, PenLine } from 'lucide-react';
import clsx from 'clsx';
import { Logo } from '@/components/Logo';
import { Button, Card, Field, Input } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { subjects } from '@/content/subjects';
import {
  ProgramFields,
  draftFromProfile,
  patchFromDraft,
  validateProgram,
} from '@/features/profile/ProgramFields';
import { PreviewBanner } from '@/components/AppShell';

const steps = ['Chương trình học', 'Điểm số', 'Ôn tập'];

export function OnboardingPage() {
  const { profile, updateProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [draft, setDraft] = useState(() => draftFromProfile(profile!));
  const [gradeChoice, setGradeChoice] = useState<'later' | 'import'>('later');
  const [chosen, setChosen] = useState<string[]>(profile!.active_subjects);
  const [goal, setGoal] = useState(String(profile!.daily_goal));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function go(n: number) {
    setError(null);
    if (n > step && step === 0) {
      const v = validateProgram(draft);
      if (v) return setError(v);
    }
    setDir(n > step ? 1 : -1);
    setStep(n);
  }

  async function finish() {
    const g = Number(goal);
    if (!Number.isInteger(g) || g < 1 || g > 500)
      return setError('Mục tiêu cần là số nguyên từ 1 đến 500.');
    setBusy(true);
    try {
      await updateProfile({
        ...patchFromDraft(draft),
        active_subjects: chosen,
        daily_goal: g,
        onboarded: true,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không lưu được.');
      setBusy(false);
    }
  }

  return (
    <div className="grain min-h-dvh">
      <PreviewBanner />
      <div className="relative z-10 mx-auto flex min-h-dvh max-w-2xl flex-col px-5 py-8">
        <Logo />
        <div className="mt-10">
          <p className="text-sm text-ink-3">Bước {step + 1}/3</p>
          <ol className="mt-3 flex gap-2" aria-label="Tiến trình">
            {steps.map((s, i) => (
              <li key={s} className="flex-1">
                <span
                  className={clsx(
                    'block h-1.5 rounded-full transition-colors duration-300',
                    i <= step ? 'bg-amber-500' : 'bg-line',
                  )}
                />
                <span
                  className={clsx('mt-2 block text-xs', i === step ? 'text-ink' : 'text-ink-3')}
                >
                  {s}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="relative mt-8 flex-1">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={step}
              custom={dir}
              initial={{ opacity: 0, x: dir * 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -28 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {step === 0 && (
                <>
                  <h1 className="text-[28px]">
                    Chào {draft.display_name || 'bạn'}! Kể mình nghe về chương trình học nhé.
                  </h1>
                  <p className="mt-2 text-ink-2">
                    Thông tin này giúp tính tín chỉ còn lại và khoảng cách đến mục tiêu.
                  </p>
                  <Card className="mt-6 p-6">
                    <ProgramFields draft={draft} onChange={setDraft} />
                  </Card>
                </>
              )}
              {step === 1 && (
                <>
                  <h1 className="text-[28px]">Bạn muốn đưa điểm cũ vào thế nào?</h1>
                  <p className="mt-2 text-ink-2">
                    Phần Tracking mở ở giai đoạn tiếp theo. Chọn trước để mình nhắc bạn đúng lúc.
                  </p>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {(
                      [
                        [
                          'import',
                          FileSpreadsheet,
                          'Import từ Google Sheet',
                          'Dán bảng điểm hoặc tải tệp CSV, web tự ghép cột.',
                        ],
                        [
                          'later',
                          PenLine,
                          'Tự nhập sau',
                          'Thêm từng học phần khi rảnh, điểm tự quy đổi.',
                        ],
                      ] as const
                    ).map(([key, Icon, title, text]) => (
                      <button
                        key={key}
                        onClick={() => setGradeChoice(key)}
                        className={clsx(
                          'relative rounded-[var(--radius-card)] border bg-surface p-5 text-left transition-all',
                          gradeChoice === key
                            ? 'border-amber-500 shadow-[0_0_0_4px_var(--accent-soft)]'
                            : 'border-line hover:border-line-strong',
                        )}
                        aria-pressed={gradeChoice === key}
                      >
                        {gradeChoice === key && (
                          <Check className="absolute top-4 right-4 size-5 text-amber-600" />
                        )}
                        <Icon className="size-6 text-amber-600" strokeWidth={1.75} />
                        <p className="mt-3">{title}</p>
                        <p className="mt-1 text-sm text-ink-2">{text}</p>
                      </button>
                    ))}
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <h1 className="text-[28px]">Kỳ này bạn đang học môn nào?</h1>
                  <p className="mt-2 text-ink-2">
                    Các môn đã chọn sẽ hiện trước trên trang chủ. Bạn đổi lại được bất cứ lúc nào.
                  </p>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {subjects.map((s) => {
                      const on = chosen.includes(s.slug);
                      return (
                        <button
                          key={s.slug}
                          onClick={() =>
                            setChosen((c) => (on ? c.filter((x) => x !== s.slug) : [...c, s.slug]))
                          }
                          aria-pressed={on}
                          className={clsx(
                            'flex items-center gap-3 rounded-2xl border bg-surface p-4 text-left transition-all active:scale-[0.98]',
                            on
                              ? 'border-amber-500 shadow-[0_0_0_4px_var(--accent-soft)]'
                              : 'border-line hover:border-line-strong',
                          )}
                        >
                          <span
                            className="grid size-10 place-items-center rounded-xl text-lg"
                            style={{
                              background: `linear-gradient(135deg, ${s.tone.from}, ${s.tone.to})`,
                            }}
                          >
                            {s.emoji}
                          </span>
                          <span className="flex-1">{s.code}</span>
                          {on && <Check className="size-4.5 text-amber-600" />}
                        </button>
                      );
                    })}
                  </div>
                  <Card className="mt-6 p-5">
                    <Field
                      label="Mục tiêu tối thiểu mỗi ngày (lượt ôn)"
                      htmlFor="ob-goal"
                      hint="Đạt mục tiêu này trước 01:00 thì được tính streak. Gợi ý: 20."
                    >
                      <Input
                        id="ob-goal"
                        inputMode="numeric"
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        className="max-w-32"
                      />
                    </Field>
                  </Card>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
          >
            {error}
          </p>
        )}
        <div className="mt-8 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => go(step - 1)}
            className={clsx(step === 0 && 'invisible')}
          >
            <ArrowLeft className="size-4" /> Quay lại
          </Button>
          {step < 2 ? (
            <Button onClick={() => go(step + 1)}>
              Tiếp tục <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button onClick={finish} loading={busy}>
              Vào trang chủ <ArrowRight className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
