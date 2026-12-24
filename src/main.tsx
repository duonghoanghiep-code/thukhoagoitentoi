import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { Gate } from '@/components/Gate';
import '@/index.css';

const App = lazy(() => import('@/App'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Gate>
      <Suspense>
        <App />
      </Suspense>
    </Gate>
  </StrictMode>,
);
