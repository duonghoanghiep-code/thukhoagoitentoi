import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, LogOut, Moon, Shield, Sun } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Button, Card, Field, Input } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { useTheme } from '@/lib/theme';
import { ProgramFields, draftFromProfile, patchFromDraft, validateProgram } from './ProgramFields';

export function SettingsPage() {
  const { profile, email, updateProfile, signOut } = useAuth();
  const { theme, toggle } = useTheme();
  const [draft, setDraft] = useState(() => draftFromProfile(profile!));
  const [goal, setGoal] = useState(String(profile!.daily_goal));
  const [share, setShare] = useState(profile!.share_streak);
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function save() {
    const v = validateProgram(draft);
    const g = Number(goal);
    if (v) return setError(v);
    if (!Number.isInteger(g) || g < 1 || g > 500)
      return setError('Mục tiêu hằng ngày cần là số nguyên từ 1 đến 500.');
    setError(null);
    setState('saving');
    try {
      await updateProfile({ ...patchFromDraft(draft), daily_goal: g, share_streak: share });
      setState('saved');
      setTimeout(() => setState('idle'), 1800);
    } catch (e) {
      setState('idle');
      setError(e instanceof Error ? e.message : 'Không lưu được.');
    }
  }

  return (
    <>
      <PageHeader eyebrow="Cài đặt" title="Hồ sơ & tuỳ chọn" />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card className="p-6">
          <h2 className="mb-5 text-lg">Thông tin chương trình</h2>
          <ProgramFields draft={draft} onChange={setDraft} />
          <h2 className="mt-8 mb-5 text-lg">Học tập</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Mục tiêu tối thiểu mỗi ngày"
              htmlFor="goal"
              hint="Số lượt ôn để thắp lửa streak"
            >
              <Input
                id="goal"
                inputMode="numeric"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              />
            </Field>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-4">
              <input
                type="checkbox"
                checked={share}
                onChange={(e) => setShare(e.target.checked)}
                className="mt-1 size-4 accent-amber-600"
              />
              <span>
                <span className="block text-sm">Hiện streak trên bảng bạn bè</span>
                <span className="block text-xs text-ink-3">
                  Chỉ streak và số ngày học. Điểm số luôn riêng tư.
                </span>
              </span>
            </label>
          </div>
          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
            >
              {error}
            </p>
          )}
          <div className="mt-6 flex justify-end">
            <Button onClick={save} loading={state === 'saving'}>
              {state === 'saved' ? (
                <>
                  <Check className="size-4" /> Đã lưu
                </>
              ) : (
                'Lưu thay đổi'
              )}
            </Button>
          </div>
        </Card>
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-lg">Giao diện</h2>
            <button
              onClick={toggle}
              className="mt-4 flex w-full items-center justify-between rounded-xl border border-line p-4 text-left hover:bg-surface-2"
            >
              <span className="flex items-center gap-3">
                {theme === 'dark' ? <Moon className="size-5" /> : <Sun className="size-5" />}
                {theme === 'dark' ? 'Tối' : 'Sáng'}
              </span>
              <span className="text-sm text-ink-3">Đổi</span>
            </button>
          </Card>
          {profile!.role === 'admin' && (
            <Link to="/admin" className="block md:hidden">
              <Card className="flex items-center gap-3 p-5">
                <Shield className="size-5 text-amber-600" /> Quản trị: mã mời & thành viên
              </Card>
            </Link>
          )}
          <Card className="p-6">
            <h2 className="text-lg">Tài khoản</h2>
            <p className="mt-2 text-sm text-ink-2">{email}</p>
            <Button variant="danger" className="mt-4 w-full" onClick={signOut}>
              <LogOut className="size-4" /> Đăng xuất
            </Button>
          </Card>
        </div>
      </div>
    </>
  );
}
