import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Check, Loader2, MailCheck, X } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { authErrorMessage, useAuth } from './AuthProvider';
import { PasswordInput } from './PasswordInput';
import { Button, Field, Input } from '@/components/ui';
import { supabase } from '@/lib/supabase';

type CodeState = 'idle' | 'checking' | 'valid' | 'invalid';

function passwordStrength(p: string): { score: 0 | 1 | 2 | 3; label: string } {
  if (!p) return { score: 0, label: '' };
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
  if (p.length < 8) return { score: 0, label: 'Cần ít nhất 8 ký tự' };
  return { score: s as 1 | 2 | 3, label: ['', 'Tạm được', 'Khá mạnh', 'Rất mạnh'][s] };
}

export function SignupPage() {
  const { signUp, preview } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [codeState, setCodeState] = useState<CodeState>('idle');
  const [requiresInvite, setRequiresInvite] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  useEffect(() => {
    if (preview) return;
    supabase!.rpc('signup_requires_invite').then(({ data }) => setRequiresInvite(data !== false));
  }, [preview]);

  // Debounced live check of the invite code.
  useEffect(() => {
    const c = code.trim();
    if (preview || !requiresInvite || c.length < 4) {
      setCodeState('idle');
      return;
    }
    setCodeState('checking');
    const t = setTimeout(async () => {
      const { data } = await supabase!.rpc('check_invite_code', { p_code: c });
      setCodeState(data ? 'valid' : 'invalid');
    }, 450);
    return () => clearTimeout(t);
  }, [code, preview, requiresInvite]);

  const strength = passwordStrength(password);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return setError('Cho mình biết tên bạn nhé.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Email chưa đúng định dạng.');
    if (password.length < 8) return setError('Mật khẩu cần ít nhất 8 ký tự.');
    if (requiresInvite && !preview && codeState === 'invalid')
      return setError('Mã mời không hợp lệ.');
    setBusy(true);
    try {
      const { needsConfirmation } = await signUp({
        email: email.trim(),
        password,
        displayName: name.trim(),
        inviteCode: code.trim().toUpperCase(),
      });
      if (needsConfirmation) setSentTo(email.trim());
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (sentTo) {
    return (
      <AuthLayout
        title="Kiểm tra hộp thư nhé"
        footer={
          <Link to="/dang-nhap" className="text-amber-700 dark:text-amber-300">
            Về trang đăng nhập
          </Link>
        }
      >
        <div className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
          <MailCheck className="size-6 shrink-0 text-amber-600" />
          <p className="text-ink-2">
            Mình đã gửi thư xác nhận đến <strong className="font-normal text-ink">{sentTo}</strong>.
            Bấm vào liên kết trong thư để kích hoạt tài khoản. Không thấy thì xem thử mục Spam.
          </p>
        </div>
      </AuthLayout>
    );
  }

  const codeIcon =
    codeState === 'checking' ? (
      <Loader2 className="mr-2 size-4 animate-spin text-ink-3" />
    ) : codeState === 'valid' ? (
      <Check className="mr-2 size-4 text-mastered" aria-label="Mã hợp lệ" />
    ) : codeState === 'invalid' ? (
      <X className="mr-2 size-4 text-danger" aria-label="Mã không hợp lệ" />
    ) : null;

  return (
    <AuthLayout
      title="Tham gia vòng tròn"
      subtitle={
        requiresInvite
          ? 'Website chỉ dành cho bạn bè. Bạn cần một mã mời để đăng ký.'
          : 'Bạn là người đầu tiên — tài khoản này sẽ là quản trị viên, không cần mã mời.'
      }
      footer={
        <>
          Đã có tài khoản?{' '}
          <Link
            to="/dang-nhap"
            className="font-normal text-amber-700 underline-offset-4 hover:underline dark:text-amber-300"
          >
            Đăng nhập
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        {requiresInvite && (
          <Field
            label="Mã mời"
            htmlFor="code"
            error={codeState === 'invalid' ? 'Mã không hợp lệ, đã hết lượt hoặc đã hết hạn.' : null}
            hint="Hỏi người đã mời bạn vào nhóm."
          >
            <Input
              id="code"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="VD: BANTHAN-7K2Q"
              invalid={codeState === 'invalid'}
              trailing={codeIcon}
              className="tracking-[0.12em] uppercase"
            />
          </Field>
        )}
        <Field label="Tên hiển thị" htmlFor="name">
          <Input
            id="name"
            autoComplete="nickname"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Bạn muốn được gọi là gì?"
          />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ban@gmail.com"
          />
        </Field>
        <Field label="Mật khẩu" htmlFor="password" hint={strength.label}>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="flex gap-1.5 pt-1" aria-hidden>
            {[1, 2, 3].map((i) => (
              <span
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors duration-300 ${strength.score >= i ? 'bg-amber-500' : 'bg-line'}`}
              />
            ))}
          </div>
        </Field>
        {error && (
          <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
            {error}
          </p>
        )}
        <Button type="submit" loading={busy} className="w-full" size="lg">
          Tạo tài khoản
        </Button>
      </form>
    </AuthLayout>
  );
}
