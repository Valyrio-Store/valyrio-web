// Fachada: decide entre API real (../http) y datos mock (../mock) según VITE_USE_MOCK.
// Los componentes importan siempre desde aquí; para reconectar la API basta con VITE_USE_MOCK=false.
import { USE_MOCK } from "../config/app";
import * as http from "./http/products";
import * as mock from "./mock/products";

const api = USE_MOCK ? mock : http;

export const createProduct = (...args) => api.createProduct(...args);
export const deleteProduct = (...args) => api.deleteProduct(...args);
export const getProducts = (...args) => api.getProducts(...args);
export const getProductById = (...args) => api.getProductById(...args);
export const getInventorySummary = (...args) => api.getInventorySummary(...args);
export const updateProduct = (...args) => api.updateProduct(...args);
