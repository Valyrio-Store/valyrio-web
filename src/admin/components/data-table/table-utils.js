const collator = new Intl.Collator("es", { numeric: true, sensitivity: "base" });

/** Compara números como números y el resto como texto en español (con números naturales). */
export const compare = (a, b) =>
  typeof a === "number" && typeof b === "number" ? a - b : collator.compare(String(a ?? ""), String(b ?? ""));

/** Números de página compactos: 1 … 4 5 6 … 12 */
export function pageList(page, count) {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i);
  const set = new Set([0, count - 1, page - 1, page, page + 1].filter((p) => p >= 0 && p < count));
  const sorted = [...set].sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push(`gap${p}`);
    out.push(p);
  });
  return out;
}

/** Texto del contador: "1 orden", "11–20 de 57 órdenes"… */
export function rangeLabel({ loading, total, from, to, noun, nounOne }) {
  if (loading) return "Cargando…";
  if (total === 1) return `1 ${nounOne}`;
  return total ? `${from}–${to} de ${total} ${noun}` : `0 ${noun}`;
}
