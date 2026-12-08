import { formatDate, formatPrice } from "../../lib/format";
import { formatWindow } from "../../lib/custom-order";

export const STEPS = ["Confirmado", "Preparando", "En camino", "Entregado"];
export const STEPS_ENCARGO = ["Confirmado", "En producción", "Listo para entregar", "Entregado"];

/** Encargos de camisetas: la etapa la marca la tienda (confirmado → producción → listo → entregado). */
function encargoStage(o) {
  const llega = formatWindow([new Date(o.entregaDesde), new Date(o.entregaHasta)]);
  const saldo = o.saldo > 0 ? ` Saldo al recibir: ${formatPrice(o.saldo)}.` : "";
  switch (o.etapa) {
    case "entregado":
      return { step: 3, steps: STEPS_ENCARGO, label: "Entregado", tone: "success", note: "Tu encargo ya está contigo. ¡Que la disfrutes!" };
    case "listo":
      return { step: 2, steps: STEPS_ENCARGO, label: "Listo para entregar", tone: "accent", note: `Tu camiseta ya llegó. Te escribimos por WhatsApp para coordinar la entrega.${saldo}` };
    case "produccion":
      return { step: 1, steps: STEPS_ENCARGO, label: "En producción", tone: "accent", note: `Estamos preparando tu encargo. Llega ${llega}.${saldo}` };
    default:
      return { step: 0, steps: STEPS_ENCARGO, label: "Encargo confirmado", tone: "accent", note: `Recibimos tu pago y enviamos el pedido a producción. Llega ${llega}.${saldo}` };
  }
}

/**
 * La API solo guarda el estado del pago; la etapa del envío se deriva de la fecha
 * (mock) hasta que el backend tenga seguimiento real.
 */
export function orderStage(o) {
  if (o.tipo === "encargo" && o.estado !== "FAILED") return encargoStage(o);
  if (o.estado === "FAILED") return { step: -1, label: "Cancelado", tone: "danger", note: "El pago no se completó. No se hizo ningún cargo." };
  if (o.estado === "Pendiente") return { step: 0, label: "Pago en revisión", tone: "warn", note: "Estamos confirmando tu pago. Te avisamos por WhatsApp." };
  const days = (Date.now() - new Date(o.createdAt).getTime()) / 864e5;
  if (days < 1.5) return { step: 1, label: "Preparando", tone: "accent", note: "Estamos empacando tu pedido con su estuche." };
  if (days < 4) return { step: 2, label: "En camino", tone: "accent", note: "Tu pedido va en camino. Llega en las próximas 24 h." };
  return { step: 3, label: "Entregado", tone: "success", note: `Entregado el ${formatDate(new Date(new Date(o.createdAt).getTime() + 2 * 864e5))}.` };
}

/** Un pedido terminado (entregado o cancelado) se puede volver a comprar; si no, se pregunta por él. */
export const isClosed = (stage) => stage.step === 3 || stage.step === -1;
