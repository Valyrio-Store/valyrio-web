import { Api, unwrap } from "./base-api";

/** Zonas donde la tienda entrega, con su costo de envío en córdobas. */
export const getShippingZones = async () => unwrap(await Api.get("/shipping-zones"));
