import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from '../layout';
import { AuthLayout } from '../layout';
import { LoginPage, DashboardPage, HomePage, AccountSettingsPage, AccountProfilePage, NotFoundPage } from '../pages';
import { ProtectedRoute } from './ProtectedRoute';
import { ROUTES } from '../const';

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: ROUTES.LOGIN, element: <LoginPage /> },
    ],
  },

  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { path: ROUTES.ROOT, element: <Navigate to={ROUTES.HOME} replace /> },
          { path: ROUTES.HOME, element: <HomePage /> },
          { path: ROUTES.DASHBOARD, element: <DashboardPage /> },
          { path: ROUTES.ACCOUNT_SETTINGS, element: <AccountSettingsPage /> },
          { path: ROUTES.ACCOUNT_PROFILE, element: <AccountProfilePage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);
