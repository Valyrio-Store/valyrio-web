// Fachada: decide entre API real (../http) y datos mock (../mock) según VITE_USE_MOCK.
// Los componentes importan siempre desde aquí; para reconectar la API basta con VITE_USE_MOCK=false.
import { USE_MOCK } from "../../config/app";
import * as http from "../http/stats";
import * as mock from "../mock/stats";

const api = USE_MOCK ? mock : http;

export const generarReporte = (...args) => api.generarReporte(...args);
export const getStats = (...args) => api.getStats(...args);
