import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Layers, NotebookPen } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { Card } from '@/components/ui';
import { subjectBySlug } from '@/content/subjects';
import { NotFoundPage } from '@/components/NotFoundPage';

export function SubjectPage() {
  const { mon = '' } = useParams();
  const s = subjectBySlug(mon);
  if (!s) return <NotFoundPage />;
  return (
    <>
      <Link
        to="/hoc-tap"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-3 hover:text-ink"
      >
        <ArrowLeft className="size-4" /> Các môn
      </Link>
      <PageHeader eyebrow={s.code} title={s.name}>
        {s.description}
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="mb-3 text-lg">Các phần thi</h2>
          <div className="space-y-3">
            {s.sections.map((sec) => (
              <Card key={sec.slug} className="flex items-center gap-4 p-5 opacity-80">
                <Layers className="size-5 text-ink-3" strokeWidth={1.75} />
                <div className="flex-1">
                  <p>{sec.name}</p>
                  <p className="text-sm text-ink-3">0 mục · chưa mở</p>
                </div>
              </Card>
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-3 text-lg">Bản đồ độ nhớ</h2>
          <Card className="p-5">
            <div className="grid grid-cols-6 gap-1.5" aria-hidden>
              {Array.from({ length: 24 }).map((_, i) => (
                <span key={i} className="aspect-square rounded-md bg-sunken" />
              ))}
            </div>
            <p className="mt-3 text-sm text-ink-3">
              Mỗi ô là một chủ đề. Màu càng đậm, bạn càng nhớ chắc; ô nhạt dần là phần đang phai.
            </p>
          </Card>
        </section>
      </div>

      <div className="mt-8">
        <EmptyState icon={<NotebookPen className="size-7" />} title="Nội dung đang được biên soạn">
          Các phần ôn tập của {s.code} sẽ được thêm theo đúng cấu trúc đề thi. Khi có nội dung, bạn
          sẽ ôn bằng flashcard, trắc nghiệm, điền khuyết, tự luận và thi thử.
        </EmptyState>
      </div>
    </>
  );
}
