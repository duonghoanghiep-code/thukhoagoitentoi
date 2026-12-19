import { Link } from 'react-router-dom';
import { Flame } from './Flame';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-2.5 rounded-xl"
      aria-label="Thủ Khoa Gọi Tên Tôi — Trang chủ"
    >
      <span className="grid size-9 place-items-center rounded-xl bg-accent-soft transition-transform group-hover:-rotate-6">
        <Flame size={24} lit={false} className="[&_stop]:transition-colors" />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block text-[15px] font-medium tracking-tight text-ink">Thủ Khoa</span>
          <span className="block text-xs text-ink-3">Gọi Tên Tôi</span>
        </span>
      )}
    </Link>
  );
}
