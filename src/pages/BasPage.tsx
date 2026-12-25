import { useSearchParams } from 'react-router-dom';
import { EmptyPart, PartsHeader, usePart } from '@/components/Parts';
import { findSubject } from '@/content/subjects';
import { EssayPanel } from '@/features/bas/essay/EssayPanel';
import { QuizPart } from '@/features/bas/QuizPart';
import { Segmented } from '@/features/bas/ui';

export function BasPage() {
  const s = findSubject('bas')!;
  const [params, setParams] = useSearchParams();
  const part = usePart(s);
  const recite = params.get('che-do') === 'thuoc';

  return (
    <div className="-mt-6 sm:-mt-12">
      <PartsHeader s={s} part={part} />

      {part === 1 ? (
        <QuizPart />
      ) : part === 2 ? (
        <section key={part} aria-label="Part 2" className="rise mt-10">
          <Segmented
            label="Chế độ"
            value={recite ? 'thuoc' : 'doc'}
            onChange={(m) =>
              setParams(m === 'thuoc' ? { part: '2', 'che-do': m } : { part: '2' }, {
                replace: true,
              })
            }
            options={[
              { value: 'doc', label: 'Học hiểu' },
              { value: 'thuoc', label: 'Học thuộc' },
            ]}
          />
          <div className="mt-8">
            <EssayPanel recite={recite} />
          </div>
        </section>
      ) : (
        <EmptyPart key={part} label={`Part ${part}`} />
      )}
    </div>
  );
}
