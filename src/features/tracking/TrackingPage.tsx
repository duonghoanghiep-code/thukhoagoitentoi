import { BarChart3, Calculator, ClipboardList, HeartHandshake } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Card } from '@/components/ui';
import { EmptyState } from '@/components/EmptyState';

const upcoming = [
  {
    icon: ClipboardList,
    title: 'Bảng điểm',
    text: 'Nhập điểm thành phần, điểm chữ và hệ 4 tự cập nhật. Import từ Google Sheet.',
  },
  {
    icon: BarChart3,
    title: 'Tổng quan',
    text: 'CGPA, GPA từng kỳ và từng năm, tín chỉ tích luỹ, phân bố điểm chữ.',
  },
  {
    icon: Calculator,
    title: 'Mô phỏng',
    text: 'Muốn đạt CGPA X thì các kỳ sau cần bao nhiêu; thi cuối kỳ cần mấy điểm để lên A+.',
  },
  {
    icon: HeartHandshake,
    title: 'Rèn luyện',
    text: 'Điểm rèn luyện từng kỳ, trung bình toàn khoá và xếp loại.',
  },
];

export function TrackingPage() {
  return (
    <>
      <PageHeader eyebrow="Tracking" title="Kết quả học tập & rèn luyện">
        Thay cho Google Sheet: nhập điểm một lần, mọi chỉ số tự tính và cập nhật ngay.
      </PageHeader>
      <EmptyState icon={<BarChart3 className="size-7" />} title="Phân hệ này đang được xây dựng">
        Giai đoạn 2 và 3 sẽ mở các phần dưới đây. Tài khoản của bạn đã sẵn sàng để lưu điểm.
      </EmptyState>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {upcoming.map(({ icon: Icon, title, text }) => (
          <Card key={title} className="flex gap-4 p-5">
            <Icon className="mt-0.5 size-5 shrink-0 text-amber-600" strokeWidth={1.75} />
            <div>
              <h3 className="text-base">{title}</h3>
              <p className="mt-1 text-sm text-ink-2">{text}</p>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
