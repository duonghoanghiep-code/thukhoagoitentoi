import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { subjects } from '@/content/subjects';
import { Ring } from './Lines';

function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-transparent bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-6 px-5 sm:px-10">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 text-[14px] font-normal"
          aria-label="Trang chính"
        >
          <Ring className="text-gold" />
          <span>Thủ Khoa</span>
          <span className="hidden text-ink-3 sm:inline">/</span>
          <span className="hidden sm:inline">Gọi Tên Tôi</span>
        </Link>
        <nav aria-label="Các môn" className="-mr-2 flex gap-1 overflow-x-auto">
          {subjects.map((s) => (
            <NavLink
              key={s.slug}
              to={`/${s.slug}`}
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 text-[14px] sm:px-3.5 whitespace-nowrap transition-colors ${isActive ? 'bg-gold-soft text-ink' : 'text-ink-2 hover:text-ink'}`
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

function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-5xl justify-between px-5 py-7 text-[13px] text-ink-3 sm:px-10">
        <span>Thủ Khoa Gọi Tên Tôi</span>
        <span>{subjects.map((s) => s.code).join(' · ')}</span>
      </div>
    </footer>
  );
}

export function Layout() {
  const { pathname } = useLocation();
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
        className="rise mx-auto max-w-5xl px-5 pt-14 sm:px-10 sm:pt-24"
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
