// Fachada: decide entre API real (../http) y datos mock (../mock) según VITE_USE_MOCK.
// Los componentes importan siempre desde aquí; para reconectar la API basta con VITE_USE_MOCK=false.
import { USE_MOCK } from "../config/app";
import * as http from "./http/users";
import * as mock from "./mock/users";

const api = USE_MOCK ? mock : http;

export const getUsers = (...args) => api.getUsers(...args);
export const updateUserStatus = (...args) => api.updateUserStatus(...args);

export const updateUserRole = (...args) => http.updateUserRole(...args);
export const createUser = (...args) => http.createUser(...args);
