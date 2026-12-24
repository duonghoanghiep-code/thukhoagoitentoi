import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { Cross, Segmented } from '../ui';
import { Burger } from './Burger';
import { essays } from './essays';
import { Reciter } from './Reciter';

type Mode = 'doc' | 'thuoc';

export function EssayPage() {
  const { n } = useParams();
  const [params, setParams] = useSearchParams();
  const essay = essays.find((e) => String(e.n) === n);
  if (!essay) return <Navigate to="/bas?part=2" replace />;
  const mode: Mode = params.get('che-do') === 'thuoc' ? 'thuoc' : 'doc';
  const query = mode === 'thuoc' ? '?che-do=thuoc' : '';

  return (
    <div className="-mt-7 sm:-mt-14">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            to={`/bas?part=2${mode === 'thuoc' ? '&che-do=thuoc' : ''}`}
            aria-label="Thoát"
            className="-ml-3 grid size-10 place-items-center rounded-full text-ink-2 transition-colors hover:bg-gold-soft hover:text-bronze"
          >
            <Cross />
          </Link>
          <nav aria-label="Essay" className="flex gap-0.5">
            {essays.map((e) => (
              <Link
                key={e.n}
                to={`/bas/essay/${e.n}${query}`}
                aria-label={e.topic}
                title={e.topic}
                aria-current={e === essay ? 'page' : undefined}
                className="grid size-9 place-items-center rounded-full text-[15px] text-ink-2 transition-colors hover:bg-gold-soft/60 hover:text-bronze aria-[current]:bg-gold-soft aria-[current]:font-normal aria-[current]:text-ink"
              >
                {e.n}
              </Link>
            ))}
          </nav>
        </div>
        <Segmented
          label="Chế độ"
          value={mode}
          onChange={(m) => setParams(m === 'thuoc' ? { 'che-do': m } : {}, { replace: true })}
          options={[
            { value: 'doc', label: 'Học hiểu' },
            { value: 'thuoc', label: 'Học thuộc' },
          ]}
        />
      </div>
      <div key={mode} className="rise">
        {mode === 'doc' ? <Burger essay={essay} /> : <Reciter essay={essay} />}
      </div>
    </div>
  );
}
