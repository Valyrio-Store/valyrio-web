/**
 * Reglas de las camisetas por encargo (línea Valyrio Store).
 * Precios de ejemplo: las publicaciones de @valyrio_store no indican precio.
 */

export const ENCARGO = {
  diasMin: 15,
  diasMax: 20,
  anticipo: 0.5,
  nombreNumero: 150,
  nombreMax: 12,
};

export const VERSIONES = {
  aficion: { id: "aficion", label: "Afición", hint: "Corte regular, escudo bordado", extra: 0 },
  jugador: { id: "jugador", label: "Jugador", hint: "Tela técnica y ajuste ceñido, como en la cancha", extra: 400 },
};

const filled = (v) => v !== undefined && v !== null && String(v).trim() !== "";

/** ¿Lleva nombre o número estampado? */
export const hasMarca = (p) => Boolean(p) && (filled(p.nombre) || filled(p.numero));

/** Precio unitario según versión y si lleva nombre y número. */
export const unitPrice = (base, p = {}) =>
  Number(base) + (VERSIONES[p.version]?.extra ?? 0) + (hasMarca(p) ? ENCARGO.nombreNumero : 0);

const addDays = (from, n) => {
  const d = new Date(from);
  d.setDate(d.getDate() + n);
  return d;
};

/** Ventana de entrega estimada para un encargo hecho en `from`. */
export const deliveryWindow = (from = new Date()) => [addDays(from, ENCARGO.diasMin), addDays(from, ENCARGO.diasMax)];

const dayMonth = new Intl.DateTimeFormat("es-NI", { day: "numeric", month: "long" });

/** "entre el 20 y el 25 de diciembre" / "entre el 28 de diciembre y el 2 de enero". */
export const formatWindow = ([a, b]) => {
  const sameMonth = a.getMonth() === b.getMonth();
  return sameMonth
    ? `entre el ${a.getDate()} y el ${dayMonth.format(b)}`
    : `entre el ${dayMonth.format(a)} y el ${dayMonth.format(b)}`;
};

/** Texto corto de la personalización: "Jugador · MESSI 10". */
export const personalizacionLabel = (p) => {
  if (!p) return "";
  const marca = [p.nombre, p.numero].filter(filled).join(" ");
  return [VERSIONES[p.version]?.label, marca].filter(Boolean).join(" · ");
};

/**
 * Cuánto se paga hoy según el plan elegido. El anticipo solo aplica a lo que es por encargo;
 * el resto del carrito y el envío se pagan completos.
 */
export const paymentSplit = (items, grand, plan) => {
  const encargo = items.filter((i) => i.encargo).reduce((s, i) => s + Number(i.precio) * i.cantidad, 0);
  const saldo = plan === "anticipo" ? Math.round(encargo * (1 - ENCARGO.anticipo)) : 0;
  return { encargo, hoy: grand - saldo, saldo };
};
