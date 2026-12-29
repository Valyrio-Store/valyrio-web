/** Totales del pedido: subtotal + envío de la zona elegida (0 mientras no se elige) + dedicatoria si la lleva. */
export const totalsFor = (subtotal, shipping = 0, dedication = 0) => ({ shipping, dedication, grand: subtotal + shipping + dedication });
