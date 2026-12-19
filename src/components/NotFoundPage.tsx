import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { Button } from './ui';

export function NotFoundPage() {
  return (
    <EmptyState
      icon={<Compass className="size-7" />}
      title="Không tìm thấy trang này"
      action={
        <Link to="/">
          <Button>Về trang chủ</Button>
        </Link>
      }
    >
      Có thể đường dẫn đã thay đổi hoặc trang chưa được tạo.
    </EmptyState>
  );
}
