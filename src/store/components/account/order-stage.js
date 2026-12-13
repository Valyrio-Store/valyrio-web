import { formatDate } from "../../lib/format";

export const STEPS = ["Pedido recibido", "Confirmado", "Preparando", "En camino", "Entregado"];
const LAST = STEPS.length - 1;

const byStatus = {
  pending_payment: (o) => ({
    step: 0,
    label: o.paymentMethod === "whatsapp" ? "Esperando tu pago" : "Pago pendiente",
    tone: "warn",
    note:
      o.paymentMethod === "whatsapp"
        ? "Coordina el pago con nosotros por WhatsApp. Reservamos tus productos mientras tanto."
        : "Estamos esperando la confirmación de tu pago.",
  }),
  confirmed: () => ({ step: 1, label: "Pedido confirmado", tone: "accent", note: "Recibimos tu pago. En breve empezamos a prepararlo." }),
  preparing: () => ({ step: 2, label: "Preparando", tone: "accent", note: "Estamos empacando tu pedido con su estuche." }),
  out_for_delivery: (o) => ({
    step: 3,
    label: "En camino",
    tone: "accent",
    note: o.courier ? `${o.courier.name} lleva tu pedido. Llega hoy.` : "Tu pedido va en camino.",
  }),
  delivered: (o) => {
    const at = o.timeline?.findLast?.((t) => t.status === "delivered")?.createdAt;
    return { step: LAST, label: "Entregado", tone: "success", note: at ? `Entregado el ${formatDate(at)}. ¡Que lo disfrutes!` : "Tu pedido ya está contigo. ¡Que lo disfrutes!" };
  },
  cancelled: () => ({ step: -1, label: "Cancelado", tone: "danger", note: "El pedido se canceló y no se hizo ningún cargo pendiente." }),
};

/** Etapa visible de un pedido según su estado en la API (con la nota que explica qué sigue). */
export function orderStage(o) {
  return (byStatus[o.status] ?? byStatus.pending_payment)(o);
}

/** Un pedido terminado (entregado o cancelado) se puede volver a comprar; si no, se pregunta por él. */
export const isClosed = (stage) => stage.step === LAST || stage.step === -1;
