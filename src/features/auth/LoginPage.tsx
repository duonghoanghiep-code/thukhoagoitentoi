import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from './AuthLayout';
import { authErrorMessage, useAuth } from './AuthProvider';
import { PasswordInput } from './PasswordInput';
import { Button, Field, Input } from '@/components/ui';

export function LoginPage() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Chào mừng trở lại"
      subtitle="Đăng nhập để tiếp tục chuỗi ngày học của bạn."
      footer={
        <>
          Chưa có tài khoản?{' '}
          <Link
            to="/dang-ky"
            className="font-normal text-amber-700 underline-offset-4 hover:underline dark:text-amber-300"
          >
            Đăng ký bằng mã mời
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ban@gmail.com"
          />
        </Field>
        <Field label="Mật khẩu" htmlFor="password">
          <PasswordInput
            id="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <div className="flex justify-end">
          <Link to="/quen-mat-khau" className="text-sm text-ink-2 hover:text-ink">
            Quên mật khẩu?
          </Link>
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
            {error}
          </p>
        )}
        <Button type="submit" loading={busy} className="w-full" size="lg">
          Đăng nhập
        </Button>
      </form>
    </AuthLayout>
  );
}
