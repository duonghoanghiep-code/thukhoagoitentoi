import { useState, type FormEvent } from 'react';
import { AuthLayout } from './AuthLayout';
import { authErrorMessage, useAuth } from './AuthProvider';
import { PasswordInput } from './PasswordInput';
import { Button, Field } from '@/components/ui';

export function ResetPasswordPage() {
  const { setNewPassword } = useAuth();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setError('Mật khẩu cần ít nhất 8 ký tự.');
    setBusy(true);
    setError(null);
    try {
      await setNewPassword(password);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Đặt mật khẩu mới"
      subtitle="Chọn một mật khẩu bạn dễ nhớ nhưng người khác khó đoán."
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <Field label="Mật khẩu mới" htmlFor="password" error={error}>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <Button type="submit" loading={busy} className="w-full" size="lg">
          Lưu mật khẩu
        </Button>
      </form>
    </AuthLayout>
  );
}
