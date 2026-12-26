/**
 * Khóa và mở phần câu bổ sung (src/content/bas/extra.json) bằng mật khẩu của web.
 * Bản chưa khóa không được đưa vào repo.
 *
 *   MAT_KHAU=... node scripts/seal.mjs khoa duong-dan/extra.json
 *   MAT_KHAU=... node scripts/seal.mjs mo > /tmp/extra.json
 */
import { readFileSync, writeFileSync } from 'node:fs';

const OUT = new URL('../src/content/bas/extra.json', import.meta.url);
const { subtle } = globalThis.crypto;
const b64 = (b) => Buffer.from(b).toString('base64');
const bytes = (s) => Buffer.from(s, 'base64');

async function keyOf(password, salt) {
  const base = await subtle.importKey('raw', Buffer.from(password), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600_000 },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

const [mode, file] = process.argv.slice(2);
const password = process.env.MAT_KHAU;
if (!password || !['khoa', 'mo'].includes(mode)) throw new Error('Xem cách dùng ở đầu file.');
if (mode === 'khoa') {
  const { salt } = JSON.parse(readFileSync(OUT, 'utf8'));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const text = JSON.stringify(JSON.parse(readFileSync(file, 'utf8')));
  const data = await subtle.encrypt(
    { name: 'AES-GCM', iv },
    await keyOf(password, bytes(salt)),
    Buffer.from(text),
  );
  writeFileSync(OUT, JSON.stringify({ salt, iv: b64(iv), data: b64(data) }) + '\n');
} else {
  const { salt, iv, data } = JSON.parse(readFileSync(OUT, 'utf8'));
  const text = await subtle.decrypt(
    { name: 'AES-GCM', iv: bytes(iv) },
    await keyOf(password, bytes(salt)),
    bytes(data),
  );
  process.stdout.write(Buffer.from(text));
}
