import dayjs from "dayjs";
import { amountOf, money } from "../../lib/format";
import { isPaid } from "../../lib/orders";
import { stockState, totalStock } from "../../lib/stock";

export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

/** Total y cantidad de órdenes pagadas entre dos fechas. */
export const sumSince = (orders, from, to = dayjs().add(1, "minute")) =>
  orders
    .filter((o) => isPaid(o) && !dayjs(o.fecha).isBefore(from) && dayjs(o.fecha).isBefore(to))
    .reduce((acc, o) => ({ total: acc.total + amountOf(o), count: acc.count + 1 }), { total: 0, count: 0 });

/** Ventas de hoy, últimos 7 días (y los 7 anteriores) y últimos 30 días. */
export function salesKpis(orders) {
  if (!orders) return null;
  const today = dayjs().startOf("day");
  return {
    hoy: sumSince(orders, today),
    d7: sumSince(orders, today.subtract(6, "day")),
    prev7: sumSince(orders, today.subtract(13, "day"), today.subtract(6, "day")),
    d30: sumSince(orders, today.subtract(29, "day")),
  };
}

/** Lista de pendientes: encargos atrasados o listos, pagos pendientes y productos con poco stock. */
export function pendingTasks({ encargos, orders, products }) {
  const t = [];
  const atrasados = encargos.filter((o) => o.etapa !== "entregado" && o.entregaHasta && dayjs(o.entregaHasta).isBefore(dayjs(), "day"));
  const listos = encargos.filter((o) => o.etapa === "listo");
  const pendientes = (orders ?? []).filter((o) => o.estado === "Pendiente" || o.estado === "PENDING");
  if (atrasados.length) t.push({ to: "/admin/custom-orders", tone: "bad", text: plural(atrasados.length, "encargo atrasado", "encargos atrasados"), meta: "Pasó la fecha prometida" });
  if (listos.length)
    t.push({ to: "/admin/custom-orders", tone: "info", text: plural(listos.length, "encargo listo para entregar", "encargos listos para entregar"), meta: `Saldo ${money(listos.reduce((s, o) => s + Number(o.saldo || 0), 0))}` });
  if (pendientes.length) t.push({ to: "/admin/orders?status=Pendiente", tone: "warn", text: plural(pendientes.length, "orden con pago pendiente", "órdenes con pago pendiente"), meta: "Revisar pago" });
  products
    .map((p) => ({ p, s: stockState(p), n: totalStock(p) }))
    .filter((x) => x.s.id === "agotado" || x.s.id === "bajo")
    .sort((a, b) => (a.n ?? 0) - (b.n ?? 0))
    .forEach(({ p, s, n }) => t.push({ to: `/admin/products?q=${encodeURIComponent(p.name)}`, tone: s.tone, text: p.name, meta: s.id === "agotado" ? "Agotado" : `Quedan ${n}` }));
  return t;
}
