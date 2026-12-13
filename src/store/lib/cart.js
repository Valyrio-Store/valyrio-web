import { BRAND, USE_MOCK } from "../../config/app";

export const SHIPPING_COST = 100;
// Con la API real el total del pedido no incluye envío todavía: se coordina por WhatsApp. Así lo que
// se muestra es exactamente lo que se cobra.
export const shippingFor = (subtotal) =>
  USE_MOCK && subtotal < BRAND.freeShippingFrom && subtotal > 0 ? SHIPPING_COST : 0;

/** Totales del pedido: subtotal + envío (gratis desde BRAND.freeShippingFrom). */
export const totalsFor = (subtotal) => {
  const shipping = shippingFor(subtotal);
  return { shipping, grand: subtotal + shipping };
};
