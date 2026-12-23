import { lazy, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Home } from '@/pages/Home';
import { SubjectPage } from '@/pages/SubjectPage';
import { NotFound } from '@/pages/NotFound';
import '@/index.css';

const bas = () => import('@/pages/bas');
const BasPage = lazy(() => bas().then((m) => ({ default: m.BasPage })));
const PracticeSession = lazy(() => bas().then((m) => ({ default: m.PracticeSession })));
const MockSession = lazy(() => bas().then((m) => ({ default: m.MockSession })));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="bas" element={<BasPage />} />
          <Route path="bas/luyen-tap" element={<PracticeSession />} />
          <Route path="bas/thi-thu/:id" element={<MockSession />} />
          <Route path=":mon" element={<SubjectPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  </StrictMode>,
);
