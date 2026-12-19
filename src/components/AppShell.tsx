import { useEffect, useRef, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Flame as FlameIcon,
  Home,
  LineChart,
  LogOut,
  Moon,
  Settings,
  Shield,
  Sun,
} from 'lucide-react';
import clsx from 'clsx';
import { Logo } from './Logo';
import { useAuth } from '@/features/auth/AuthProvider';
import { useTheme } from '@/lib/theme';

const nav = [
  { to: '/', label: 'Trang chủ', icon: Home, key: 'h' },
  { to: '/tracking', label: 'Tracking', icon: LineChart, key: 't' },
  { to: '/hoc-tap', label: 'Học tập', icon: BookOpen, key: 's' },
  { to: '/streak', label: 'Streak', icon: FlameIcon, key: 'k' },
  { to: '/cai-dat', label: 'Cài đặt', icon: Settings, key: 'c' },
];

/** Global "g then <key>" shortcuts. */
function useGoShortcuts() {
  const navigate = useNavigate();
  const armed = useRef(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement;
      if (
        el.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return;
      if (armed.current) {
        armed.current = false;
        const hit = nav.find((n) => n.key === e.key.toLowerCase());
        if (hit) navigate(hit.to);
        return;
      }
      if (e.key === 'g') {
        armed.current = true;
        clearTimeout(timer);
        timer = setTimeout(() => (armed.current = false), 900);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);
}

function ThemeButton({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      className={clsx(
        'grid size-10 place-items-center rounded-xl text-ink-2 transition-colors hover:bg-accent-soft hover:text-ink',
        className,
      )}
      aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ rotate: -90, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          exit={{ rotate: 90, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-amber-600 text-sm font-medium text-[#2b1a06]">
      {initials || '?'}
    </span>
  );
}

function Sidebar() {
  const { profile, signOut } = useAuth();
  const items =
    profile?.role === 'admin'
      ? [...nav, { to: '/admin', label: 'Quản trị', icon: Shield, key: 'a' }]
      : nav;
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-surface-2/60 px-4 py-6 backdrop-blur md:flex">
      <div className="px-2">
        <Logo />
      </div>
      <nav className="mt-10 flex flex-col gap-1" aria-label="Điều hướng chính">
        {items.map(({ to, label, icon: Icon, key }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              clsx(
                'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-colors',
                isActive ? 'text-ink' : 'text-ink-2 hover:bg-accent-soft/60 hover:text-ink',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-xl bg-accent-soft"
                    transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                  />
                )}
                <Icon
                  className={clsx(
                    'relative size-5',
                    isActive && 'text-amber-700 dark:text-amber-300',
                  )}
                  strokeWidth={1.75}
                />
                <span className="relative flex-1">{label}</span>
                <kbd className="relative hidden rounded-md border border-line px-1.5 text-[10px] text-ink-3 group-hover:inline">
                  g {key}
                </kbd>
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
        <Avatar name={profile?.display_name ?? ''} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-normal">{profile?.display_name}</p>
          <p className="truncate text-xs text-ink-3">
            {profile?.role === 'admin' ? 'Quản trị viên' : 'Thành viên'}
          </p>
        </div>
        <ThemeButton className="size-8" />
        <button
          onClick={signOut}
          className="grid size-8 place-items-center rounded-lg text-ink-3 hover:bg-danger-soft hover:text-danger"
          aria-label="Đăng xuất"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </aside>
  );
}

function MobileTopBar() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/85 px-4 py-3 backdrop-blur-lg md:hidden">
      <Logo />
      <ThemeButton />
    </header>
  );
}

function BottomNav() {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden"
    >
      <ul className="grid grid-cols-5">
        {nav.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex flex-col items-center gap-0.5 py-2.5 text-[11px]',
                  isActive ? 'text-amber-700 dark:text-amber-300' : 'text-ink-3',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative grid h-7 w-12 place-items-center">
                    {isActive && (
                      <motion.span
                        layoutId="bnav-pill"
                        className="absolute inset-0 rounded-full bg-accent-soft"
                      />
                    )}
                    <Icon className="relative size-5" strokeWidth={isActive ? 2 : 1.6} />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function PreviewBanner() {
  const { preview } = useAuth();
  if (!preview) return null;
  return (
    <div className="relative z-40 bg-amber-200/70 px-4 py-1.5 text-center text-xs text-amber-950 dark:bg-amber-900/40 dark:text-amber-100">
      Chế độ xem thử · chưa kết nối Supabase · dữ liệu chỉ lưu trên trình duyệt này
    </div>
  );
}

export function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

export function AppShell() {
  useGoShortcuts();
  return (
    <div className="grain min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-amber-500 px-3 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Bỏ qua đến nội dung
      </a>
      <PreviewBanner />
      <div className="relative z-10 flex">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <MobileTopBar />
          <main
            id="main"
            tabIndex={-1}
            className="mx-auto w-full max-w-6xl px-4 pt-6 pb-28 outline-none sm:px-8 md:pt-10 md:pb-16"
          >
            <PageTransition>
              <Outlet />
            </PageTransition>
          </main>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
