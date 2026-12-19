import { Link } from 'react-router-dom';
import { Arrow } from '@/components/Lines';

export function NotFound() {
  return (
    <>
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-[44px]">Không có trang này</h1>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 text-[15px] text-ink-2 hover:text-ink"
      >
        <Arrow dir="left" /> Trang chính
      </Link>
    </>
  );
}
