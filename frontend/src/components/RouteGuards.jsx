import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import SessionScreen from './SessionScreen.jsx';

export function ProtectedRoute() {
  const { user, status } = useAuth();
  const location = useLocation();
  if (status !== 'ready') return <SessionScreen />;
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

export function GuestRoute() {
  const { user, status } = useAuth();
  const location = useLocation();
  if (status !== 'ready') return <SessionScreen />;
  return user ? <Navigate to={location.state?.from || '/menu'} replace /> : <Outlet />;
}