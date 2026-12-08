// Fachada: decide entre API real (../http) y datos mock (../mock) según VITE_USE_MOCK.
// Los componentes importan siempre desde aquí; para reconectar la API basta con VITE_USE_MOCK=false.
import { USE_MOCK } from "../../config/app";
import * as http from "../http/authApi";
import * as mock from "../mock/authApi";

const api = USE_MOCK ? mock : http;

export const forgotPassword = (...args) => api.forgotPassword(...args);
export const login = (...args) => api.login(...args);
export const loginWithGoogle = (...args) => api.loginWithGoogle(...args);
export const register = (...args) => api.register(...args);
export const resetPassword = (...args) => api.resetPassword(...args);
