import { lazy } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Home } from '@/pages/Home';
import { SubjectPage } from '@/pages/SubjectPage';
import { NotFound } from '@/pages/NotFound';

const bas = () => import('@/pages/bas');
const BasPage = lazy(() => bas().then((m) => ({ default: m.BasPage })));
const PracticeSession = lazy(() =>
  import('@/features/bas/PracticeSession').then((m) => ({ default: m.PracticeSession })),
);
const MockSession = lazy(() =>
  import('@/features/bas/MockSession').then((m) => ({ default: m.MockSession })),
);
const BasCourse = lazy(() => bas().then((m) => m.ready.then(() => ({ default: m.Course }))));
const EssayPage = lazy(() => bas().then((m) => ({ default: m.EssayPage })));

const elt1 = () => import('@/pages/elt1');
const Elt1Course = lazy(() => elt1().then((m) => ({ default: m.Course })));
const Elt1Page = lazy(() => elt1().then((m) => ({ default: m.Elt1Page })));

const tthcm = () => import('@/pages/tthcm');
const TthcmPage = lazy(() => tthcm().then((m) => ({ default: m.TthcmPage })));
const LessonPage = lazy(() => tthcm().then((m) => ({ default: m.LessonPage })));
const TthcmMock = lazy(() => tthcm().then((m) => ({ default: m.MockSession })));

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="bas" element={<BasCourse />}>
            <Route index element={<BasPage />} />
            <Route path="luyen-tap" element={<PracticeSession />} />
            <Route path="thi-thu/:id" element={<MockSession />} />
            <Route path="essay/:n" element={<EssayPage />} />
          </Route>
          <Route path="elt1" element={<Elt1Course />}>
            <Route index element={<Elt1Page />} />
            <Route path="luyen-tap" element={<PracticeSession />} />
            <Route path="thi-thu/:id" element={<MockSession />} />
          </Route>
          <Route path="tthcm" element={<TthcmPage />} />
          <Route path="tthcm/thi/:id" element={<TthcmMock />} />
          <Route path="tthcm/:ma" element={<LessonPage />} />
          <Route path=":mon" element={<SubjectPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
