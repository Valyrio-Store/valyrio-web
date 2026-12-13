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

// Solo existen con la API real (seguimiento, motorizados y PayPal); la UI que los usa se oculta en modo mock.
export const getOrderCounts = (...args) => http.getOrderCounts(...args);
export const getOrderDetail = (...args) => http.getOrderDetail(...args);
export const updateOrderStatus = (...args) => http.updateOrderStatus(...args);
export const assignCourier = (...args) => http.assignCourier(...args);
export const getMyDeliveries = (...args) => http.getMyDeliveries(...args);
export const createPaypalOrder = (...args) => http.createPaypalOrder(...args);
export const capturePaypalOrder = (...args) => http.capturePaypalOrder(...args);
