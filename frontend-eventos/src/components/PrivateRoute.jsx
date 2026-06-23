import { Navigate } from 'react-router-dom';
import { getToken, isAdmin } from '../api/auth';

/**
 * Protege rutas que requieren sesión activa.
 * Si se pasa requireAdmin={true}, también verifica que el usuario sea admin;
 * si no lo es, redirige a /events en lugar de dejarlo ver el panel.
 */
export default function PrivateRoute({ children, requireAdmin = false }) {
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin()) {
    return <Navigate to="/events" replace />;
  }

  return children;
}