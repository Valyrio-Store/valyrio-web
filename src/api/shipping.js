// Fachada: zonas de entrega de la API real o de ejemplo en modo demostración.
import { USE_MOCK } from "../config/app";
import * as http from "./http/shipping";
import * as mock from "./mock/shipping";

export const getShippingZones = (...args) => (USE_MOCK ? mock : http).getShippingZones(...args);
export const getShippingQuote = (...args) => (USE_MOCK ? mock : http).getShippingQuote(...args);
export const getCargoRoutes = (...args) => (USE_MOCK ? mock : http).getCargoRoutes(...args);
export const getAdminShippingZones = (...args) => (USE_MOCK ? mock : http).getAdminShippingZones(...args);
