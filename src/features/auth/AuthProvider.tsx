import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export type Profile = {
  id: string;
  display_name: string;
  avatar_url: string | null;
  cohort: string | null;
  major: string | null;
  program_credits: number;
  target_cgpa: number | null;
  daily_goal: number;
  active_subjects: string[];
  role: 'student' | 'admin';
  onboarded: boolean;
  share_streak: boolean;
};

export type EditableProfile = Partial<
  Pick<
    Profile,
    | 'display_name'
    | 'avatar_url'
    | 'cohort'
    | 'major'
    | 'program_credits'
    | 'target_cgpa'
    | 'daily_goal'
    | 'active_subjects'
    | 'onboarded'
    | 'share_streak'
  >
>;

type AuthState = {
  /** True when running without Supabase (local UI preview). */
  preview: boolean;
  loading: boolean;
  session: Session | null;
  email: string | null;
  profile: Profile | null;
  /** True right after a password-recovery link was opened. */
  recovering: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: {
    email: string;
    password: string;
    displayName: string;
    inviteCode: string;
  }) => Promise<{ needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  sendReset: (email: string) => Promise<void>;
  setNewPassword: (password: string) => Promise<void>;
  updateProfile: (patch: EditableProfile) => Promise<void>;
};

const Ctx = createContext<AuthState | null>(null);

const PREVIEW_KEY = 'tk-preview-profile';
const previewDefault: Profile = {
  id: 'preview',
  display_name: 'Bạn',
  avatar_url: null,
  cohort: null,
  major: 'Sư phạm Tiếng Anh',
  program_credits: 136,
  target_cgpa: 3.6,
  daily_goal: 20,
  active_subjects: [],
  role: 'admin',
  onboarded: false,
  share_streak: false,
};

function readPreview(): Profile | null {
  try {
    const raw = localStorage.getItem(PREVIEW_KEY);
    return raw ? { ...previewDefault, ...JSON.parse(raw) } : null;
  } catch {
    return null;
  }
}
function writePreview(p: Profile | null) {
  try {
    if (p) localStorage.setItem(PREVIEW_KEY, JSON.stringify(p));
    else localStorage.removeItem(PREVIEW_KEY);
  } catch {
    /* ignore */
  }
}

/** Maps Supabase/Postgres errors to friendly Vietnamese messages. */
export function authErrorMessage(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  if (/INVALID_INVITE_CODE|Database error saving new user/i.test(msg))
    return 'Mã mời không hợp lệ, đã hết lượt hoặc đã hết hạn.';
  if (/Invalid login credentials/i.test(msg)) return 'Email hoặc mật khẩu chưa đúng.';
  if (/Email not confirmed/i.test(msg))
    return 'Bạn cần xác nhận email trước. Hãy kiểm tra hộp thư (cả mục Spam).';
  if (/already registered|already been registered/i.test(msg))
    return 'Email này đã có tài khoản. Hãy đăng nhập.';
  if (/Password should be at least/i.test(msg)) return 'Mật khẩu cần ít nhất 8 ký tự.';
  if (/rate limit|too many/i.test(msg))
    return 'Bạn thao tác hơi nhanh. Đợi một chút rồi thử lại nhé.';
  if (/Failed to fetch|NetworkError/i.test(msg))
    return 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
  return msg || 'Có lỗi xảy ra. Thử lại nhé.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const preview = !isSupabaseConfigured;
  const [loading, setLoading] = useState(!preview);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(() => (preview ? readPreview() : null));
  const [recovering, setRecovering] = useState(false);

  const loadProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase!.from('profiles').select('*').eq('id', userId).single();
    if (error) throw error;
    setProfile(data as Profile);
  }, []);

  useEffect(() => {
    if (preview) return;
    const sb = supabase!;
    const params = new URLSearchParams(window.location.search);
    if (params.get('next') === 'reset') setRecovering(true);

    sb.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      if (data.session) await loadProfile(data.session.user.id).catch(() => setProfile(null));
      setLoading(false);
      // Drop ?code=… / ?next=… left by email links, keep the hash route.
      if (window.location.search)
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.hash || '#/'}`,
        );
    });

    const { data: sub } = sb.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      setSession(s);
      if (s) {
        // Defer to avoid calling Supabase inside the auth callback.
        setTimeout(() => loadProfile(s.user.id).catch(() => setProfile(null)), 0);
      } else {
        setProfile(null);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [preview, loadProfile]);

  const value = useMemo<AuthState>(() => {
    const redirectBase = `${window.location.origin}${window.location.pathname}`;
    return {
      preview,
      loading,
      session,
      email: preview ? (profile ? 'xem-thu@thukhoa.local' : null) : (session?.user.email ?? null),
      profile,
      recovering,

      async signIn(email, password) {
        if (preview) {
          const p = readPreview() ?? previewDefault;
          writePreview(p);
          setProfile(p);
          return;
        }
        const { error } = await supabase!.auth.signInWithPassword({ email, password });
        if (error) throw error;
      },

      async signUp({ email, password, displayName, inviteCode }) {
        if (preview) {
          const p = { ...previewDefault, display_name: displayName || previewDefault.display_name };
          writePreview(p);
          setProfile(p);
          return { needsConfirmation: false };
        }
        const { data, error } = await supabase!.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName, invite_code: inviteCode },
            emailRedirectTo: redirectBase,
          },
        });
        if (error) throw error;
        return { needsConfirmation: !data.session };
      },

      async signOut() {
        if (preview) {
          writePreview(null);
          setProfile(null);
          return;
        }
        await supabase!.auth.signOut();
      },

      async sendReset(email) {
        if (preview) return;
        const { error } = await supabase!.auth.resetPasswordForEmail(email, {
          redirectTo: `${redirectBase}?next=reset`,
        });
        if (error) throw error;
      },

      async setNewPassword(password) {
        if (preview) return;
        const { error } = await supabase!.auth.updateUser({ password });
        if (error) throw error;
        setRecovering(false);
        window.history.replaceState(null, '', `${window.location.pathname}#/`);
      },

      async updateProfile(patch) {
        if (!profile) return;
        const next = { ...profile, ...patch };
        setProfile(next); // optimistic
        if (preview) {
          writePreview(next);
          return;
        }
        const { error } = await supabase!.from('profiles').update(patch).eq('id', profile.id);
        if (error) {
          setProfile(profile);
          throw error;
        }
      },
    };
  }, [preview, loading, session, profile, recovering]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export const isSignedIn = (a: AuthState) => (a.preview ? Boolean(a.profile) : Boolean(a.session));
