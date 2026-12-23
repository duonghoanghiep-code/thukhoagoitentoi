import { Suspense, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { subjects } from '@/content/subjects';
import { Ring } from './Lines';

function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-transparent bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-6 px-5 sm:px-10">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 text-[14px] font-normal transition-colors hover:text-bronze"
          aria-label="Trang chính"
        >
          <Ring className="text-gold" />
          <span className="hidden sm:inline">Thủ Khoa Gọi Tên Tôi</span>
        </Link>
        <nav aria-label="Các môn" className="-mr-2 flex gap-1 overflow-x-auto">
          {subjects.map((s) => (
            <NavLink
              key={s.slug}
              to={`/${s.slug}`}
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 text-[14px] sm:px-3.5 whitespace-nowrap transition-colors ${isActive ? 'bg-gold-soft text-ink' : 'text-ink-2 hover:bg-gold-soft/60 hover:text-bronze'}`
              }
            >
              {s.code}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

/** Ghi vị trí con trỏ vào phần tử `.lift` để quầng sáng đi theo. */
function useGlow() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>('.lift') : null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--x', `${e.clientX - r.left}px`);
      el.style.setProperty('--y', `${e.clientY - r.top}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
}

export function Layout() {
  const { pathname } = useLocation();
  useGlow();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Bỏ qua đến nội dung
      </a>
      <Header />
      <main
        id="main"
        key={pathname}
        className="rise mx-auto max-w-5xl px-5 pt-14 pb-20 sm:px-10 sm:pt-24"
      >
        <Suspense>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
