import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { isSignedIn, useAuth } from '@/features/auth/AuthProvider';
import { AppShell } from '@/components/AppShell';
import { Flame } from '@/components/Flame';
import { LoginPage } from '@/features/auth/LoginPage';
import { SignupPage } from '@/features/auth/SignupPage';
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/features/auth/ResetPasswordPage';
import { HomePage } from '@/features/home/HomePage';
import { NotFoundPage } from '@/components/NotFoundPage';

const OnboardingPage = lazy(() =>
  import('@/features/onboarding/OnboardingPage').then((m) => ({ default: m.OnboardingPage })),
);
const TrackingPage = lazy(() =>
  import('@/features/tracking/TrackingPage').then((m) => ({ default: m.TrackingPage })),
);
const StudyPage = lazy(() =>
  import('@/features/study/StudyPage').then((m) => ({ default: m.StudyPage })),
);
const SubjectPage = lazy(() =>
  import('@/features/study/SubjectPage').then((m) => ({ default: m.SubjectPage })),
);
const StreakPage = lazy(() =>
  import('@/features/streak/StreakPage').then((m) => ({ default: m.StreakPage })),
);
const SettingsPage = lazy(() =>
  import('@/features/profile/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const AdminPage = lazy(() =>
  import('@/features/admin/AdminPage').then((m) => ({ default: m.AdminPage })),
);

function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status" aria-label="Đang tải">
      <Flame size={56} />
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="skeleton h-10 w-64" />
      <div className="skeleton h-40 w-full" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="skeleton h-32" />
        <div className="skeleton h-32" />
      </div>
    </div>
  );
}

export function App() {
  const auth = useAuth();

  if (auth.loading) return <Splash />;
  if (auth.recovering && auth.session) return <ResetPasswordPage />;

  if (!isSignedIn(auth)) {
    return (
      <Routes>
        <Route path="/dang-nhap" element={<LoginPage />} />
        <Route path="/dang-ky" element={<SignupPage />} />
        <Route path="/quen-mat-khau" element={<ForgotPasswordPage />} />
        <Route path="*" element={<Navigate to="/dang-nhap" replace />} />
      </Routes>
    );
  }

  if (!auth.profile) return <Splash />;

  if (!auth.profile.onboarded) {
    return (
      <Suspense fallback={<Splash />}>
        <OnboardingPage />
      </Suspense>
    );
  }

  return (
    <Routes>
      <Route path="/dang-nhap" element={<Navigate to="/" replace />} />
      <Route path="/dang-ky" element={<Navigate to="/" replace />} />
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route
          path="tracking/*"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <TrackingPage />
            </Suspense>
          }
        />
        <Route
          path="hoc-tap"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <StudyPage />
            </Suspense>
          }
        />
        <Route
          path="hoc-tap/:mon"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <SubjectPage />
            </Suspense>
          }
        />
        <Route
          path="streak"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <StreakPage />
            </Suspense>
          }
        />
        <Route
          path="cai-dat"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <SettingsPage />
            </Suspense>
          }
        />
        <Route
          path="admin"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <AdminPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
