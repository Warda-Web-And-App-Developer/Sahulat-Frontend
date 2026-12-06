import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from './UI';

// roles: optional list of allowed roles, e.g. ['Admin'].
export default function ProtectedRoute({ roles, children }) {
  const { user, token, booting } = useAuth();
  const loc = useLocation();

  if (booting) return <Spinner full />;
  if (!token || !user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}
