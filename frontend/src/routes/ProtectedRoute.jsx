// ============================================================================
// ProtectedRoute.jsx
//
// A React Router "layout route" -- any route nested under this one (see
// App.jsx) only renders if the user is logged in; otherwise it redirects to
// /login. Uses <Outlet /> so it works for any number of child routes
// without needing to wrap each page component individually.
// ============================================================================

import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
