/** Notas del historial que guarda la API en inglés. Se traducen aquí, así también salen las ya guardadas. */
const NOTES = {
  "Order placed. Waiting for payment confirmation on WhatsApp": "Pedido creado. Esperando confirmación del pago por WhatsApp",
  "Courier assigned": "Motorizado asignado",
  "Courier removed": "Motorizado quitado",
};

const STOCK = /^Stock ran out for (.+) before payment was recorded: check availability$/;

/** Traduce una nota del historial; si no la reconoce, la deja tal cual. */
export const timelineNote = (note) => {
  if (!note) return note;
  if (NOTES[note]) return NOTES[note];
  return note
    .split(". ")
    .map((part) => {
      const stock = part.match(STOCK);
      if (stock) return `Se agotó ${stock[1]} antes de registrar el pago: revisa disponibilidad`;
      return NOTES[part] ?? part;
    })
    .join(". ");
};
