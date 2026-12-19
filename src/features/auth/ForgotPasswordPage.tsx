import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { authErrorMessage, useAuth } from './AuthProvider';
import { Button, Field, Input } from '@/components/ui';

export function ForgotPasswordPage() {
  const { sendReset } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await sendReset(email.trim());
      setSent(true);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Quên mật khẩu"
      subtitle="Nhập email, mình sẽ gửi liên kết để bạn đặt mật khẩu mới."
      footer={
        <Link to="/dang-nhap" className="text-amber-700 dark:text-amber-300">
          ← Quay lại đăng nhập
        </Link>
      }
    >
      {sent ? (
        <div className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
          <MailCheck className="size-6 shrink-0 text-amber-600" />
          <p className="text-ink-2">
            Nếu email này có tài khoản, thư đặt lại mật khẩu đang trên đường đến. Liên kết chỉ dùng
            được một lần.
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-5">
          <Field label="Email" htmlFor="email" error={error}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Button type="submit" loading={busy} className="w-full" size="lg">
            Gửi liên kết
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
