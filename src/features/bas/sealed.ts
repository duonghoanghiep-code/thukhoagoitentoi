import sealed from '@/content/bas/extra.json';

/* Câu bổ sung nằm trong repo ở dạng mã hóa, mở bằng chìa khóa tạo từ mật khẩu lúc vào web. */

const KEY = 'chia-khoa';
const bytes = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
let memory: string | null = null;

/** Tạo chìa khóa từ mật khẩu vừa nhập và giữ đến khi đóng tab. */
export async function keepKey(password: string) {
  const base = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: bytes(sealed.salt), iterations: 600_000 },
    base,
    256,
  );
  memory = btoa(String.fromCharCode(...new Uint8Array(bits)));
  try {
    sessionStorage.setItem(KEY, memory);
  } catch {
    // chế độ riêng tư: chỉ giữ trong lần mở này
  }
}

export function storedKey(): string | null {
  try {
    return memory ?? sessionStorage.getItem(KEY);
  } catch {
    return memory;
  }
}

/** Trả về danh sách rỗng nếu không mở được. */
export async function unseal<T>(): Promise<T[]> {
  try {
    const key = await crypto.subtle.importKey('raw', bytes(storedKey()!), 'AES-GCM', false, [
      'decrypt',
    ]);
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: bytes(sealed.iv) },
      key,
      bytes(sealed.data),
    );
    return JSON.parse(new TextDecoder().decode(plain)) as T[];
  } catch {
    return [];
  }
}
