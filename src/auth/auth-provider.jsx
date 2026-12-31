import { useEffect, useReducer, useState } from "react";
import { AuthContext } from "./auth-context";
import { authReducer } from "./auth-reducer";
import { AUTH_ENABLED, USE_MOCK } from "../config/app";
import { getProfile } from "../api/profile";
import { onSessionExpired } from "../api/http/base-api";
import { toast } from "sonner";

/** Lee `exp` (segundos) del JWT sin verificar la firma: solo sirve para programar el cierre en pantalla. */
/** Minutes without interaction before the session is closed. */
const IDLE_MS = 15 * 60 * 1000;

const tokenExpiry = (token) => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null; // token de demo u otro formato: no hay vencimiento que vigilar
  }
};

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

  const clearSession = () => {
    dispatch({ type: "Logout" });
    ["token", "user", "cart", "rol", "hasVisitedDashboard"].forEach((k) => localStorage.removeItem(k));
  };

  // Sesión vencida: la API respondió 401 o el reloj llegó al `exp` del token.
  // Las rutas privadas redirigen solas a /login; en la tienda pública el usuario queda como invitado.
  useEffect(() => {
    if (USE_MOCK || !AUTH_ENABLED) return;
    const expire = () => {
      if (!localStorage.getItem("token")) return;
      clearSession();
      toast.info("Tu sesión venció. Inicia sesión de nuevo para continuar.", { id: "session-expired" });
    };
    const off = onSessionExpired(expire);
    const exp = state.token ? tokenExpiry(state.token) : null;
    // setTimeout no admite retrasos > 2^31 ms; con 15 min sobra, pero se limita por seguridad.
    const timer = exp ? setTimeout(expire, Math.min(Math.max(exp - Date.now(), 0), 2_000_000_000)) : null;
    return () => {
      off();
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.token]);

  // Inactividad: si no hay clics, teclas, scroll ni toques durante IDLE_MS, se cierra la sesión.
  // Cada interacción reinicia el reloj, así que una persona activa no se desconecta.
  useEffect(() => {
    if (USE_MOCK || !AUTH_ENABLED || !state.token) return;
    const expire = () => {
      if (!localStorage.getItem("token")) return;
      clearSession();
      toast.info("Cerramos tu sesión por inactividad. Inicia sesión de nuevo para continuar.", { id: "session-expired" });
    };
    let timer = setTimeout(expire, IDLE_MS);
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(expire, IDLE_MS);
    };
    const events = ["pointerdown", "keydown", "scroll", "touchstart", "wheel"];
    events.forEach((name) => window.addEventListener(name, reset, { passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, reset));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.token]);

  // Otra pestaña inició o cerró sesión: el token es compartido, así que esta pestaña se recarga
  // para mostrar siempre al mismo usuario que usa la API (evita pantalla de un rol con el token de otro).
  useEffect(() => {
    if (USE_MOCK || !AUTH_ENABLED) return;
    const onStorage = (e) => {
      if (e.storageArea !== localStorage) return;
      if ((e.key === "token" || e.key === null) && e.newValue !== e.oldValue) window.location.reload();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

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
