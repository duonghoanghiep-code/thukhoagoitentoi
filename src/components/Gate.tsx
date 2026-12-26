import { useEffect, useRef, useState, type ReactNode } from 'react';
import { keepKey, storedKey } from '@/features/bas/sealed';
import { Ring } from './Lines';

/** SHA-256 của mật khẩu. Đổi mật khẩu: `printf MAT_KHAU | sha256sum`. */
const HASH = '1050132de4620fec56009d2cf7a266e7fb98d29a084fc2ff6e7d20e6ff931c2a';
const LENGTH = 6;
const KEY = 'mo-khoa';

async function sha256(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const remembered = () => {
  try {
    return sessionStorage.getItem(KEY) === HASH && storedKey() !== null;
  } catch {
    return false;
  }
};

/** Khóa hỏi lại mỗi khi mở tab mới; tải lại trang thì không. */
export function Gate({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(remembered);
  const [value, setValue] = useState('');
  const [bad, setBad] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) input.current?.focus();
  }, [open]);

  if (open) return children;

  const change = async (raw: string) => {
    const v = raw.replace(/\D/g, '').slice(0, LENGTH);
    setValue(v);
    setBad(false);
    if (v.length < LENGTH) return;
    if ((await sha256(v)) === HASH) {
      await keepKey(v);
      try {
        sessionStorage.setItem(KEY, HASH);
      } catch {
        // chế độ riêng tư: chỉ mở cho lần này
      }
      setOpen(true);
    } else {
      setBad(true);
      setValue('');
    }
  };

  return (
    <main className="grid min-h-dvh place-items-center px-5 pb-[12dvh]">
      <div className="rise">
        <label
          className={`flex h-14 w-60 items-center gap-4 rounded-full border bg-white px-5 transition-[border-color,box-shadow] duration-300 focus-within:shadow-[0_18px_40px_-20px_rgb(176_122_34/0.55)] ${bad ? 'shake border-no' : 'border-line-2 focus-within:border-gold hover:border-gold'}`}
        >
          <Ring className={`shrink-0 transition-colors ${bad ? 'text-no' : 'text-gold'}`} />
          <input
            ref={input}
            value={value}
            onChange={(e) => void change(e.target.value)}
            aria-label="Mật khẩu"
            aria-invalid={bad}
            inputMode="numeric"
            autoComplete="off"
            style={{ WebkitTextSecurity: 'disc' } as React.CSSProperties}
            className="w-full min-w-0 bg-transparent text-[20px] tracking-[0.4em] outline-none"
          />
        </label>
      </div>
    </main>
  );
}
