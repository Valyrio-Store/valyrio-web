import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../auth/auth-context";
import { AUTH_ENABLED } from "../config/app";
import { homeFor } from "../auth/home-for";

/** Rutas solo para invitados (login/registro). Desactivado mientras no haya auth. */
export const PublicRoute = ({ children }) => {
  const { isAuthenticated, rol } = useContext(AuthContext);

  if (!AUTH_ENABLED) return children;
  if (isAuthenticated) return <Navigate to={homeFor(rol)} replace />;
  return children;
};

export default PublicRoute;
