import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Ban, Copy, Plus, Ticket, Users } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Badge, Button, Card, Field, Input } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { supabase } from '@/lib/supabase';
import { NotFoundPage } from '@/components/NotFoundPage';

type Invite = {
  code: string;
  note: string | null;
  max_uses: number;
  used_count: number;
  expires_at: string | null;
  revoked: boolean;
  created_at: string;
};
type Member = { id: string; display_name: string; role: string; created_at: string };

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L
function randomCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return 'TK-' + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

function status(i: Invite): { label: string; tone: 'amber' | 'neutral' | 'green' } {
  if (i.revoked) return { label: 'Đã thu hồi', tone: 'neutral' };
  if (i.expires_at && new Date(i.expires_at) < new Date())
    return { label: 'Hết hạn', tone: 'neutral' };
  if (i.used_count >= i.max_uses) return { label: 'Hết lượt', tone: 'neutral' };
  return { label: 'Còn hiệu lực', tone: 'green' };
}

export function AdminPage() {
  const { profile, preview } = useAuth();
  const [invites, setInvites] = useState<Invite[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [note, setNote] = useState('');
  const [uses, setUses] = useState('1');
  const [days, setDays] = useState('14');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (preview) return;
    const [inv, mem] = await Promise.all([
      supabase!.from('invite_codes').select('*').order('created_at', { ascending: false }),
      supabase!.from('profiles').select('id, display_name, role, created_at').order('created_at'),
    ]);
    if (inv.data) setInvites(inv.data as Invite[]);
    if (mem.data) setMembers(mem.data as Member[]);
  }, [preview]);

  useEffect(() => {
    load();
  }, [load]);

  if (profile?.role !== 'admin') return <NotFoundPage />;

  async function create(e: FormEvent) {
    e.preventDefault();
    const maxUses = Number(uses);
    const d = days.trim() ? Number(days) : null;
    if (!Number.isInteger(maxUses) || maxUses < 1)
      return setError('Số lượt dùng cần là số nguyên ≥ 1.');
    if (d !== null && (!Number.isInteger(d) || d < 1))
      return setError('Số ngày hiệu lực cần là số nguyên ≥ 1, hoặc để trống.');
    setError(null);
    setBusy(true);
    const row = {
      code: randomCode(),
      note: note.trim() || null,
      max_uses: maxUses,
      expires_at: d ? new Date(Date.now() + d * 86_400_000).toISOString() : null,
    };
    if (preview) {
      setInvites((l) => [
        { ...row, used_count: 0, revoked: false, created_at: new Date().toISOString() },
        ...l,
      ]);
    } else {
      const { error: err } = await supabase!
        .from('invite_codes')
        .insert({ ...row, created_by: profile!.id });
      if (err) setError(err.message);
      await load();
    }
    setNote('');
    setBusy(false);
  }

  async function revoke(code: string) {
    if (preview) {
      setInvites((l) => l.map((i) => (i.code === code ? { ...i, revoked: true } : i)));
      return;
    }
    await supabase!.from('invite_codes').update({ revoked: true }).eq('code', code);
    await load();
  }

  async function copy(code: string) {
    await navigator.clipboard?.writeText(code).catch(() => undefined);
    setCopied(code);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <>
      <PageHeader eyebrow="Quản trị" title="Mã mời & thành viên">
        Chỉ người có mã mời mới đăng ký được. Mỗi mã có số lượt dùng và hạn riêng.
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <Card className="p-6">
          <div className="flex items-center gap-2">
            <Ticket className="size-5 text-amber-600" />
            <h2 className="text-lg">Tạo mã mời</h2>
          </div>
          <form onSubmit={create} className="mt-5 space-y-4">
            <Field label="Ghi chú (mời ai?)" htmlFor="inv-note">
              <Input
                id="inv-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Lan lớp K4"
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Số lượt dùng" htmlFor="inv-uses">
                <Input
                  id="inv-uses"
                  inputMode="numeric"
                  value={uses}
                  onChange={(e) => setUses(e.target.value)}
                />
              </Field>
              <Field label="Hiệu lực (ngày)" htmlFor="inv-days" hint="Trống = vô hạn">
                <Input
                  id="inv-days"
                  inputMode="numeric"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                />
              </Field>
            </div>
            {error && (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}
            <Button type="submit" loading={busy} className="w-full">
              <Plus className="size-4" /> Tạo mã
            </Button>
          </form>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg">Danh sách mã</h2>
          {invites.length === 0 ? (
            <p className="mt-4 text-sm text-ink-3">
              Chưa có mã nào. Tạo mã đầu tiên để mời bạn bè.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {invites.map((i) => {
                const st = status(i);
                return (
                  <li key={i.code} className="flex flex-wrap items-center gap-3 py-3">
                    <code className="num rounded-lg bg-sunken px-2.5 py-1 text-sm tracking-wider">
                      {i.code}
                    </code>
                    <Badge tone={st.tone}>{st.label}</Badge>
                    <span className="num text-xs text-ink-3">
                      {i.used_count}/{i.max_uses} lượt
                      {i.expires_at &&
                        ` · hết hạn ${new Date(i.expires_at).toLocaleDateString('vi-VN')}`}
                    </span>
                    {i.note && (
                      <span className="w-full text-sm text-ink-2 sm:w-auto">{i.note}</span>
                    )}
                    <span className="ml-auto flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copy(i.code)}
                        aria-label={`Sao chép mã ${i.code}`}
                      >
                        <Copy className="size-4" /> {copied === i.code ? 'Đã chép' : 'Chép'}
                      </Button>
                      {st.tone === 'green' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => revoke(i.code)}
                          aria-label={`Thu hồi mã ${i.code}`}
                        >
                          <Ban className="size-4" /> Thu hồi
                        </Button>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-6 p-6">
        <div className="flex items-center gap-2">
          <Users className="size-5 text-amber-600" />
          <h2 className="text-lg">Thành viên ({preview ? 1 : members.length})</h2>
        </div>
        <ul className="mt-4 divide-y divide-line">
          {(preview
            ? [
                {
                  id: 'p',
                  display_name: profile.display_name,
                  role: 'admin',
                  created_at: new Date().toISOString(),
                },
              ]
            : members
          ).map((m) => (
            <li key={m.id} className="flex items-center justify-between py-3 text-sm">
              <span>{m.display_name}</span>
              <span className="flex items-center gap-3 text-ink-3">
                {m.role === 'admin' && <Badge>Quản trị</Badge>}
                {new Date(m.created_at).toLocaleDateString('vi-VN')}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
