/** Unidades con las que un producto cuenta como "stock bajo". */
export const LOW_STOCK = 3;

/** Stock por variante. Con la API real llega solo el nombre de la talla (sin cantidad). */
export const stockRows = (p) =>
  p?.stockPorTalla ??
  (p?.tallas ?? []).map((t) =>
    typeof t === "string" ? { name: t, stock: null } : { name: t.name ?? t.nombre, stock: Number(t.stock ?? t.cantidad ?? 0) }
  );
export const totalStock = (p) => {
  const rows = stockRows(p);
  return rows.some((r) => r.stock === null) ? null : rows.reduce((s, r) => s + r.stock, 0);
};

/** Disponible / Stock bajo / Agotado / Por encargo. */
export const stockState = (p) => {
  if (p?.porEncargo) return { id: "encargo", label: "Por encargo", tone: "info" };
  const total = totalStock(p);
  if (p?.estado === "Agotado" || total === 0) return { id: "agotado", label: "Agotado", tone: "bad" };
  if (total !== null && total <= LOW_STOCK) return { id: "bajo", label: "Stock bajo", tone: "warn" };
  return { id: "disponible", label: "Disponible", tone: "ok" };
};

