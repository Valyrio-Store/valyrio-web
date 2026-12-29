import axios from "axios";
import { translateApiMessage } from "./error-messages";

const BASE_URL = import.meta.env.VITE_API_URL;

export const Api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Todas las rutas protegidas reciben el JWT guardado al iniciar sesión.
Api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Avisa a la app cuando la API rechaza el token guardado (venció o ya no es válido). */
const expiredListeners = new Set();
export const onSessionExpired = (fn) => {
  expiredListeners.add(fn);
  return () => expiredListeners.delete(fn);
};

// La API responde { error: { code, message, details } }; lo convertimos en un Error normal
// con `status` y `code` para que la UI solo tenga que leer `error.message`.
Api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 con sesión guardada en una ruta protegida = el JWT venció. Login y registro también
    // devuelven 401 (credenciales malas) y no deben cerrar nada.
    const isAuthCall = String(error.config?.url ?? "").startsWith("/auth/");
    if (error.response?.status === 401 && !isAuthCall && localStorage.getItem("token")) {
      expiredListeners.forEach((fn) => fn());
    }
    const body = error.response?.data?.error;
    const normalized = new Error(translateApiMessage(body?.message) || error.message || "Error de conexión con el servidor");
    normalized.status = error.response?.status;
    normalized.code = body?.code;
    normalized.details = body?.details;
    return Promise.reject(normalized);
  }
);

/** Las respuestas de la API vienen envueltas en { data }. */
export const unwrap = (response) => response.data.data;
