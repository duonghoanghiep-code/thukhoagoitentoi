import { useSearchParams } from 'react-router-dom';
import { MockPanel } from './MockPanel';
import { PracticePanel } from './PracticePanel';
import { Segmented } from './ui';

type Mode = 'luyen-tap' | 'thi-thu';

export function QuizPart() {
  const [params, setParams] = useSearchParams();
  const mode: Mode = params.get('che-do') === 'thi-thu' ? 'thi-thu' : 'luyen-tap';
  return (
    <section aria-label="Part 1" className="mt-10">
      <Segmented
        label="Chế độ"
        value={mode}
        onChange={(m) => setParams(m === 'thi-thu' ? { 'che-do': m } : {}, { replace: true })}
        options={[
          { value: 'luyen-tap', label: 'Luyện tập' },
          { value: 'thi-thu', label: 'Thi thử' },
        ]}
      />
      <div key={mode} className="rise mt-8">
        {mode === 'luyen-tap' ? <PracticePanel /> : <MockPanel />}
      </div>
    </section>
  );
}
