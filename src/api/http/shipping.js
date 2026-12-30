import { Api, unwrap } from "./base-api";

/** Zonas donde la tienda entrega, con su costo de envío en córdobas (Cargo Trans: null, se cotiza). */
export const getShippingZones = async () => unwrap(await Api.get("/shipping-zones"));

/** Envío del carrito a una zona de Cargo Trans, según el peso de todo el pedido. */
export const getShippingQuote = async (zoneId) => unwrap(await Api.get(`/orders/shipping-quote?zoneId=${Number(zoneId)}`));

/** Tarifas por ruta de Cargo Trans (solo admin). */
export const getCargoRoutes = async () => unwrap(await Api.get("/admin/cargo-routes"));

/** Todas las zonas, con su ruta de Cargo Trans (solo admin). */
export const getAdminShippingZones = async () => unwrap(await Api.get("/admin/shipping-zones"));
