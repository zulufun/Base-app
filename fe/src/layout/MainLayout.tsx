import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../hooks';
import { logout } from '../redux/slices/authSlice';
import { authService } from '../services';
import { ROUTES } from '../const';
import './MainLayout.scss';

interface MainLayoutProps {
  children?: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAppSelector((s) => s.auth.user);
  const inAccountSection =
    location.pathname === ROUTES.ACCOUNT_SETTINGS || location.pathname === ROUTES.ACCOUNT_PROFILE;
  const [accountMenuOpen, setAccountMenuOpen] = useState(inAccountSection);

  useEffect(() => {
    if (inAccountSection) {
      setAccountMenuOpen(true);
    }
  }, [inAccountSection]);

  const handleLogout = async () => {
    try { await authService.logout(); } catch { /* token is stateless, proceed */ }
    dispatch(logout());
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <div className="main-layout">
      <header className="main-layout__header">
        <div className="main-layout__brand">Quản lý người dùng</div>
        <div className="main-layout__user-area">
          <span className="main-layout__username">{user?.full_name ?? user?.username}</span>
          <span className={user?.role === 'admin' ? 'main-layout__role main-layout__role--admin' : 'main-layout__role main-layout__role--user'}>
            {user?.role}
          </span>
          <button className="main-layout__logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <aside className="main-layout__sidebar">
        <NavLink
          to={ROUTES.HOME}
          className={({ isActive }) => `main-layout__nav-item${isActive ? ' main-layout__nav-item--active' : ''}`}
        >
          Home
        </NavLink>

        <NavLink
          to={ROUTES.DASHBOARD}
          className={({ isActive }) => `main-layout__nav-item${isActive ? ' main-layout__nav-item--active' : ''}`}
        >
          Dashboard
        </NavLink>

        <div className="main-layout__dropdown-wrap">
          <button
            type="button"
            className={`main-layout__dropdown-trigger${inAccountSection ? ' main-layout__nav-item--active' : ''}`}
            onClick={() => setAccountMenuOpen((prev) => !prev)}
          >
            Tài khoản
            <span className="main-layout__caret">{accountMenuOpen ? '▲' : '▼'}</span>
          </button>

          {accountMenuOpen && (
            <div className="main-layout__sub-menu">
              <NavLink
                to={ROUTES.ACCOUNT_SETTINGS}
                className={({ isActive }) => `main-layout__sub-item${isActive ? ' main-layout__sub-item--active' : ''}`}
              >
                Cài đặt
              </NavLink>
              <NavLink
                to={ROUTES.ACCOUNT_PROFILE}
                className={({ isActive }) => `main-layout__sub-item${isActive ? ' main-layout__sub-item--active' : ''}`}
              >
                Thông tin tài khoản
              </NavLink>
            </div>
          )}
        </div>
      </aside>

      <main className="main-layout__content">
        {children ?? <Outlet />}
      </main>

      <footer className="main-layout__footer">
        © 2026 User Management
      </footer>
    </div>
  );
}
