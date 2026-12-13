export const ORDER_STATUS = {
  pending_payment: { label: "Pago pendiente", tone: "warn" },
  confirmed: { label: "Confirmado", tone: "ok" },
  preparing: { label: "Preparando", tone: "ok" },
  out_for_delivery: { label: "En camino", tone: "ok" },
  delivered: { label: "Entregado", tone: "ok" },
  cancelled: { label: "Cancelado", tone: "bad" },
};
export const ORDER_FLOW = ["pending_payment", "confirmed", "preparing", "out_for_delivery", "delivered"];
export const PAYMENT_METHOD = { whatsapp: "WhatsApp", paypal: "PayPal" };
export const statusOf = (estado) => ORDER_STATUS[estado] ?? { label: estado ?? "—", tone: "" };
/** Cuenta como venta todo pedido pagado que no se canceló. */
export const isPaid = (orden) => ["confirmed", "preparing", "out_for_delivery", "delivered"].includes(orden?.estado);

/** Etapas de un encargo de camisetas, en orden. */
export const ETAPAS = [
  { id: "confirmado", label: "Confirmado", hint: "Anticipo recibido, falta pedir al proveedor" },
  { id: "produccion", label: "En producción", hint: "Pedido al proveedor / estampado" },
  { id: "listo", label: "Listo para entregar", hint: "En tienda, avisar al cliente" },
  { id: "entregado", label: "Entregado", hint: "Saldo cobrado y camiseta entregada" },
];
export const etapaIndex = (id) => Math.max(0, ETAPAS.findIndex((e) => e.id === id));

