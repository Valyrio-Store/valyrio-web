import { useEffect, useReducer, useState } from "react";
import { AuthContext } from "./auth-context";
import { authReducer } from "./auth-reducer";
import { AUTH_ENABLED, USE_MOCK } from "../config/app";
import { getProfile } from "../api/profile";

export const AuthProvider = ({ children }) => {
  const initialState = () => {
    // Sin autenticación activa simulamos una sesión de cliente demo.
    if (!AUTH_ENABLED && !localStorage.getItem("token")) {
      return { isAuthenticated: true, token: "mock-token", user: "2", rol: "2" };
    }
    return {
      isAuthenticated: localStorage.getItem("token") ? true : false,
      token: localStorage.getItem("token") || null,
      user: localStorage.getItem("user") || null,
      rol: localStorage.getItem("rol") || null,
    };
  };

  const [state, dispatch] = useReducer(authReducer, {}, initialState);

  // Con la API real el rol no se cree de localStorage: se confirma con GET /me (JWT + base de datos).
  const mustVerify = !USE_MOCK && AUTH_ENABLED;
  const [verified, setVerified] = useState(!(mustVerify && state.isAuthenticated));

  useEffect(() => {
    if (verified) return;
    let alive = true;
    getProfile()
      .then((p) => {
        if (!alive) return;
        const rol = String(p.roleId);
        dispatch({ type: "ChangeRol", payload: rol });
        localStorage.setItem("rol", rol);
      })
      .catch((e) => {
        if (!alive || e?.status !== 401) return; // sin red: se conserva la sesión, la API igual valida cada petición
        dispatch({ type: "Logout" });
        ["token", "user", "cart", "rol", "hasVisitedDashboard"].forEach((k) => localStorage.removeItem(k));
      })
      .finally(() => alive && setVerified(true));
    return () => {
      alive = false;
    };
  }, [verified]);

  const loginUser = (token, userId, rol) => {
    dispatch({
      type: "Login",
      payload: { token, userId, rol },
    });
    setVerified(true); // el rol viene de la respuesta del login

    localStorage.setItem("token", token);
    localStorage.setItem("rol", rol);
    localStorage.setItem("user", userId);
  };

  const logoutUser = () => {
    dispatch({ type: "Logout" });
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("cart");
    localStorage.removeItem("rol");
    localStorage.removeItem("hasVisitedDashboard");
  };

  const changeRole = (rol) => {
    dispatch({ type: "ChangeRol", payload: rol });
    localStorage.setItem("rol", rol);
  };

  return (
    <AuthContext.Provider
      value={{ ...state, checking: !verified, loginUser: loginUser, logoutUser: logoutUser, changeRole: changeRole }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
