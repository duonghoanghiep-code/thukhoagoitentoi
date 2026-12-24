import { lazy } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Home } from '@/pages/Home';
import { SubjectPage } from '@/pages/SubjectPage';
import { NotFound } from '@/pages/NotFound';

const bas = () => import('@/pages/bas');
const BasPage = lazy(() => bas().then((m) => ({ default: m.BasPage })));
const PracticeSession = lazy(() => bas().then((m) => ({ default: m.PracticeSession })));
const MockSession = lazy(() => bas().then((m) => ({ default: m.MockSession })));
const EssayPage = lazy(() => bas().then((m) => ({ default: m.EssayPage })));

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="bas" element={<BasPage />} />
          <Route path="bas/luyen-tap" element={<PracticeSession />} />
          <Route path="bas/thi-thu/:id" element={<MockSession />} />
          <Route path="bas/essay/:n" element={<EssayPage />} />
          <Route path=":mon" element={<SubjectPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
