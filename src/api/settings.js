// Fachada: ajustes de la tienda de la API real o de ejemplo en modo demostración.
import { USE_MOCK } from "../config/app";
import * as http from "./http/settings";
import * as mock from "./mock/settings";

const api = USE_MOCK ? mock : http;

export const getStoreSettings = (...args) => api.getStoreSettings(...args);
export const updateStoreSettings = (...args) => api.updateStoreSettings(...args);
