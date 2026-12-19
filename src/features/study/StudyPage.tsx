import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/PageHeader';
import { Badge, Card, ProgressBar } from '@/components/ui';
import { subjects } from '@/content/subjects';
import { useAuth } from '@/features/auth/AuthProvider';

export function StudyPage() {
  const { profile } = useAuth();
  const active = new Set(profile?.active_subjects ?? []);
  return (
    <>
      <PageHeader eyebrow="Học tập" title="Các môn ôn tập">
        Nội dung chung cho cả nhóm, còn tiến độ, lịch ôn và streak là của riêng bạn.
      </PageHeader>
      <div className="grid gap-5 sm:grid-cols-2">
        {subjects.map((s, i) => (
          <motion.div
            key={s.slug}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link to={`/hoc-tap/${s.slug}`} className="group block h-full">
              <Card className="relative h-full overflow-hidden p-6 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-card">
                <div
                  className="absolute -top-16 -right-16 size-44 rounded-full opacity-25 blur-2xl transition-opacity group-hover:opacity-40"
                  style={{ background: s.tone.to }}
                />
                <div className="relative flex items-start gap-4">
                  <span
                    className="grid size-14 shrink-0 place-items-center rounded-2xl text-2xl"
                    style={{ background: `linear-gradient(135deg, ${s.tone.from}, ${s.tone.to})` }}
                  >
                    {s.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl">{s.code}</h2>
                      {active.has(s.slug) && <Badge>Đang học</Badge>}
                    </div>
                    {s.name !== s.code && <p className="text-sm text-ink-2">{s.name}</p>}
                    <p className="mt-2 text-sm text-ink-3">
                      {s.sections.length} phần thi · nội dung đang biên soạn
                    </p>
                  </div>
                </div>
                <div className="relative mt-6 grid grid-cols-2 gap-4 text-xs text-ink-3">
                  <div>
                    <p className="mb-1.5">Độ bao phủ 0%</p>
                    <ProgressBar value={0} color={s.tone.from} />
                  </div>
                  <div>
                    <p className="mb-1.5">Thành thạo 0%</p>
                    <ProgressBar value={0} color={s.tone.to} />
                  </div>
                </div>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </>
  );
}
