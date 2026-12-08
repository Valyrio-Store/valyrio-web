import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../../Auth/user/context/AuthContext";
import { AUTH_ENABLED } from "../../config/app";

/** Rutas solo para invitados (login/registro). Desactivado mientras no haya auth. */
export const PublicRoute = ({ children }) => {
  const { isAuthenticated, rol } = useContext(AuthContext);

  if (!AUTH_ENABLED) return children;
  if (isAuthenticated) return <Navigate to={Number(rol) === 1 ? "/admin" : "/"} replace />;
  return children;
};

export default PublicRoute;
