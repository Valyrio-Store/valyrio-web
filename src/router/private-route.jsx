import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../auth/auth-context";
import { AUTH_ENABLED } from "../config/app";

/**
 * Protege rutas que requieren sesión (y opcionalmente un rol).
 * Mientras VITE_AUTH_ENABLED !== "true" deja pasar todo, para poder navegar libremente.
 */
export const PrivateRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, rol, checking } = useContext(AuthContext);

  if (!AUTH_ENABLED) return children;
  if (checking) return <div role="status" aria-label="Verificando sesión" style={{ minHeight: "100vh" }} />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requiredRole && Number(rol) !== Number(requiredRole)) return <Navigate to="/" replace />;
  return children;
};

export default PrivateRoute;
