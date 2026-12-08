import { BRAND } from "../../config/app";

export const SHIPPING_COST = 100;
export const shippingFor = (subtotal) => (subtotal >= BRAND.freeShippingFrom || subtotal <= 0 ? 0 : SHIPPING_COST);

/** Totales del pedido: subtotal + envío (gratis desde BRAND.freeShippingFrom). */
export const totalsFor = (subtotal) => {
  const shipping = shippingFor(subtotal);
  return { shipping, grand: subtotal + shipping };
};
