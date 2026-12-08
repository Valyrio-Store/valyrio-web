// Fachada: decide entre API real (../http) y datos mock (../mock) según VITE_USE_MOCK.
// Los componentes importan siempre desde aquí; para reconectar la API basta con VITE_USE_MOCK=false.
import { USE_MOCK } from "../../config/app";
import * as http from "../http/carrito";
import * as mock from "../mock/carrito";

const api = USE_MOCK ? mock : http;

export const addCarrito = (...args) => api.addCarrito(...args);
export const clearCarrito = (...args) => api.clearCarrito(...args);
export const deleteItemCarrito = (...args) => api.deleteItemCarrito(...args);
export const getCarrito = (...args) => api.getCarrito(...args);
export const updateItemCart = (...args) => api.updateItemCart(...args);
