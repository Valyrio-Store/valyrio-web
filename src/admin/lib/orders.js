export const ORDER_STATUS = {
  COMPLETED: { label: "Completada", tone: "ok" },
  Pendiente: { label: "Pendiente", tone: "warn" },
  PENDING: { label: "Pendiente", tone: "warn" },
  FAILED: { label: "Fallida", tone: "bad" },
};
export const statusOf = (estado) => ORDER_STATUS[estado] ?? { label: estado ?? "—", tone: "" };
export const isPaid = (orden) => orden?.estado === "COMPLETED";

/** Etapas de un encargo de camisetas, en orden. */
export const ETAPAS = [
  { id: "confirmado", label: "Confirmado", hint: "Anticipo recibido, falta pedir al proveedor" },
  { id: "produccion", label: "En producción", hint: "Pedido al proveedor / estampado" },
  { id: "listo", label: "Listo para entregar", hint: "En tienda, avisar al cliente" },
  { id: "entregado", label: "Entregado", hint: "Saldo cobrado y camiseta entregada" },
];
export const etapaIndex = (id) => Math.max(0, ETAPAS.findIndex((e) => e.id === id));

