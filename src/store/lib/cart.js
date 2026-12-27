/** Totales del pedido: subtotal + envío de la zona elegida (0 mientras no se elige). */
export const totalsFor = (subtotal, shipping = 0) => ({ shipping, grand: subtotal + shipping });
