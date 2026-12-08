// Fachada: decide entre API real (../http) y datos mock (../mock) según VITE_USE_MOCK.
// Los componentes importan siempre desde aquí; para reconectar la API basta con VITE_USE_MOCK=false.
import { USE_MOCK } from "../../config/app";
import * as http from "../http/productsApi";
import * as mock from "../mock/productsApi";

const api = USE_MOCK ? mock : http;

export const createProduct = (...args) => api.createProduct(...args);
export const deleteProduct = (...args) => api.deleteProduct(...args);
export const getAllProuducs = (...args) => api.getAllProuducs(...args);
export const getProuductById = (...args) => api.getProuductById(...args);
export const resumenInvetario = (...args) => api.resumenInvetario(...args);
export const updateProduct = (...args) => api.updateProduct(...args);
