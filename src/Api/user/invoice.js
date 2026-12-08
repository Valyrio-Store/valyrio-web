// Fachada: decide entre API real (../http) y datos mock (../mock) según VITE_USE_MOCK.
// Los componentes importan siempre desde aquí; para reconectar la API basta con VITE_USE_MOCK=false.
import { USE_MOCK } from "../../config/app";
import * as http from "../http/invoice";
import * as mock from "../mock/invoice";

const api = USE_MOCK ? mock : http;

export const createInvoice = (...args) => api.createInvoice(...args);
export const getInvoiceById = (...args) => api.getInvoiceById(...args);
export const getInvoices = (...args) => api.getInvoices(...args);
export const getSales = (...args) => api.getSales(...args);
