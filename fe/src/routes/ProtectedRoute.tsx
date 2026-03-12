import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../hooks';
import { ROUTES } from '../const';

/** Redirects unauthenticated users to the login page */
export function ProtectedRoute() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  return isAuthenticated ? <Outlet /> : <Navigate to={ROUTES.LOGIN} replace />;
}
