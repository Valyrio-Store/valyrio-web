// Fachada: decide entre API real (../http) y datos mock (../mock) según VITE_USE_MOCK.
// Los componentes importan siempre desde aquí; para reconectar la API basta con VITE_USE_MOCK=false.
import { USE_MOCK } from "../config/app";
import * as http from "./http/cart";
import * as mock from "./mock/cart";

const api = USE_MOCK ? mock : http;

export const addToCart = (...args) => api.addToCart(...args);
export const clearCart = (...args) => api.clearCart(...args);
export const removeCartItem = (...args) => api.removeCartItem(...args);
export const getCart = (...args) => api.getCart(...args);
export const updateCartItem = (...args) => api.updateCartItem(...args);
