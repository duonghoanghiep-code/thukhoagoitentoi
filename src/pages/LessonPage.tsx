import { useMemo } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { Reciter } from '@/features/bas/essay/Reciter';
import { Cross, Segmented } from '@/features/bas/ui';
import { essayDoc, items, lesson, topic } from '@/features/tthcm/lessons';
import { MindMap } from '@/features/tthcm/MindMap';
import { Notebook } from '@/features/tthcm/Notebook';

type Mode = 'hieu' | 'dan' | 'bai';

function Lesson({ code }: { code: string }) {
  const [params, setParams] = useSearchParams();
  const item = items.find((x) => x.code === code)!;
  const blocks = useMemo(() => lesson(code), [code]);
  const doc = useMemo(() => blocks && essayDoc(code, blocks), [code, blocks]);
  const q = params.get('che-do');
  const mode: Mode = q === 'dan' || q === 'bai' ? q : 'hieu';

  return (
    <div className="-mt-7 sm:-mt-14">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-3">
          <Link
            to="/tthcm"
            aria-label="Thoát"
            className="-ml-3 grid size-10 place-items-center rounded-full text-ink-2 transition-colors hover:bg-gold-soft hover:text-bronze"
          >
            <Cross />
          </Link>
          <span className="text-[28px] leading-none text-bronze">{code}</span>
          <span className="text-[15px] text-ink-2">{item.short}</span>
        </div>
        <Segmented
          label="Chế độ"
          value={mode}
          onChange={(m) => setParams(m === 'hieu' ? {} : { 'che-do': m }, { replace: true })}
          options={[
            { value: 'hieu', label: 'Học hiểu' },
            { value: 'dan', label: 'Học dàn' },
            { value: 'bai', label: 'Học bài' },
          ]}
        />
      </div>

      {blocks && doc ? (
        <div key={mode} className="rise">
          {mode === 'hieu' && (
            <Notebook code={code} title={topic(code) ?? item.title} blocks={blocks} />
          )}
          {mode === 'dan' && <MindMap code={code} />}
          {mode === 'bai' && <Reciter essay={doc} />}
        </div>
      ) : (
        <section className="mt-10 grid min-h-72 place-content-center gap-3 rounded-[26px] border border-dashed border-line-2 p-8 text-center">
          <h1 className="max-w-xl text-[20px] leading-snug">{item.title}</h1>
          <svg viewBox="0 0 200 40" className="mx-auto h-8 w-48 text-line-2" aria-hidden>
            <path d="M0 20h200" stroke="currentColor" strokeDasharray="2 6" />
            <circle cx="100" cy="20" r="5" className="fill-paper" stroke="currentColor" />
          </svg>
          <span className="sr-only">Chưa có nội dung</span>
        </section>
      )}
    </div>
  );
}

export function LessonPage() {
  const { ma } = useParams();
  if (!items.some((x) => x.code === ma)) return <Navigate to="/tthcm" replace />;
  return <Lesson key={ma} code={ma!} />;
}
