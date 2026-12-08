// Fachada: decide entre API real (../http) y datos mock (../mock) según VITE_USE_MOCK.
// Los componentes importan siempre desde aquí; para reconectar la API basta con VITE_USE_MOCK=false.
import { USE_MOCK } from "../../config/app";
import * as http from "../http/ordenes";
import * as mock from "../mock/ordenes";

const api = USE_MOCK ? mock : http;

export const createOrden = (...args) => api.createOrden(...args);
export const getAllOrdenes = (...args) => api.getAllOrdenes(...args);
export const getResumeOrdenes = (...args) => api.getResumeOrdenes(...args);
export const getEncargos = (...args) => api.getEncargos(...args);
export const updateEncargo = (...args) => api.updateEncargo(...args);
