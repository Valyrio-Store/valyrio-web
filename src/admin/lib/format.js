import dayjs from "dayjs";
import "dayjs/locale/es";
import { formatAmount } from "../../lib/format-number";

dayjs.locale("es");

/** Todos los montos de la tienda están en córdobas: "C$ 1,250". */
export const money = (v) => `C$ ${formatAmount(v)}`;

/** La API envía el monto como texto ("900.00 NIO"); el mock además manda `total` numérico. */
export const amountOf = (orden) =>
  typeof orden?.total === "number" ? orden.total : parseFloat(String(orden?.monto ?? "").replace(/[^\d.-]/g, "")) || 0;

export const fmtDate = (d, f = "DD MMM YYYY") => (d ? dayjs(d).format(f) : "—");
export const fromNow = (d) => {
  if (!d) return "—";
  const days = dayjs().startOf("day").diff(dayjs(d).startOf("day"), "day");
  if (days <= 0) return "Hoy";
  if (days === 1) return "Ayer";
  if (days < 30) return `Hace ${days} días`;
  return fmtDate(d);
};

