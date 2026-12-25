import { EmptyPart, PartsHeader, usePart } from '@/components/Parts';
import { findSubject } from '@/content/subjects';
import { QuizPart } from '@/features/bas/QuizPart';

export function Elt1Page() {
  const s = findSubject('elt1')!;
  const part = usePart(s);
  return (
    <div className="-mt-6 sm:-mt-12">
      <PartsHeader s={s} part={part} />
      {part === 1 ? <QuizPart /> : <EmptyPart key={part} label={s.parts[part - 1].title} />}
    </div>
  );
}
