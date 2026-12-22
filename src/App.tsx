import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { NotificationToast } from './components/NotificationToast';
import { ClientLayout } from './layouts/ClientLayout';
import { WorkerLayout } from './layouts/WorkerLayout';
import { ApprovalsPage } from './pages/client/ApprovalsPage';
import { DocumentsPage } from './pages/client/DocumentsPage';
import { FinancesPage } from './pages/client/FinancesPage';
import { MessagesPage } from './pages/client/MessagesPage';
import { OverviewPage } from './pages/client/OverviewPage';
import { PhotosPage } from './pages/client/PhotosPage';
import { StagesPage } from './pages/client/StagesPage';
import { SitePage } from './pages/worker/SitePage';
import { TasksPage } from './pages/worker/TasksPage';
import { TodayPage } from './pages/worker/TodayPage';
import { WorkerMessagesPage } from './pages/worker/WorkerMessagesPage';
import { WorkerPhotosPage } from './pages/worker/WorkerPhotosPage';
import { useAppStore } from './store/useAppStore';

/** При переходе между разделами прокручиваем страницу к началу. */
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

/** Корень приложения ведёт в кабинет той роли, которая была активна в прошлый раз. */
function RoleRedirect() {
  const role = useAppStore((state) => state.role);
  return <Navigate to={role === 'worker' ? '/worker' : '/client'} replace />;
}

export function App() {
  // На GitHub Pages приложение открывается из подпапки /remont-os/.
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '');

  return (
    <BrowserRouter basename={basename}>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<RoleRedirect />} />

        <Route path="/client" element={<ClientLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="stages" element={<StagesPage />} />
          <Route path="photos" element={<PhotosPage />} />
          <Route path="finances" element={<FinancesPage />} />
          <Route path="approvals" element={<ApprovalsPage />} />
          <Route path="documents" element={<DocumentsPage />} />
          <Route path="messages" element={<MessagesPage />} />
        </Route>

        <Route path="/worker" element={<WorkerLayout />}>
          <Route index element={<TodayPage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="photos" element={<WorkerPhotosPage />} />
          <Route path="messages" element={<WorkerMessagesPage />} />
          <Route path="site" element={<SitePage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <NotificationToast />
    </BrowserRouter>
  );
}
