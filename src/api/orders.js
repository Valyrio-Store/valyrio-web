// Fachada: decide entre API real (../http) y datos mock (../mock) según VITE_USE_MOCK.
// Los componentes importan siempre desde aquí; para reconectar la API basta con VITE_USE_MOCK=false.
import { USE_MOCK } from "../config/app";
import * as http from "./http/orders";
import * as mock from "./mock/orders";

const api = USE_MOCK ? mock : http;

export const createOrder = (...args) => api.createOrder(...args);
export const getUserOrders = (...args) => api.getUserOrders(...args);
export const getAllOrders = (...args) => api.getAllOrders(...args);
export const getCustomOrders = (...args) => api.getCustomOrders(...args);
export const updateCustomOrder = (...args) => api.updateCustomOrder(...args);
