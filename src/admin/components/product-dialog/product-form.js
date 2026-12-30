import { LOW_STOCK } from "../../lib/stock";

/** Reglas y datos del formulario de producto (sin React). */

export const MAX_NAME = 80;
export const MAX_DESC = 500;
export const MAX_MB = 5;

/** Variantes sugeridas por categoría (atajos para no escribirlas). */
export const SUGGESTED = {
  camisetas: ["S", "M", "L", "XL", "XXL"],
  joyeria: ["Ajustable", "6", "7", "8", "9"],
  lentes: ["Blue block", "Fotocromático", "Sol"],
  relojes: ["Plateado", "Dorado", "Negro"],
  perfumes: ["50 ml", "100 ml", "200 ml"],
  billeteras: ["Negro", "Café"],
};

export const EMPTY = { name: "", categoria: "joyeria", destacado: false, description: "", price: "", cost: "", weight: "", variants: [], main: null, second: null };

/** Huella del formulario para saber si hay cambios sin guardar. */
export const snap = (f) => JSON.stringify({ ...f, main: f.main instanceof File ? `${f.main.name}:${f.main.size}` : f.main, second: f.second instanceof File ? `${f.second.name}:${f.second.size}` : f.second });

export const urlOf = (img) => (img instanceof File ? URL.createObjectURL(img) : img || null);

export function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = "Escribe el nombre del producto.";
  else if (f.name.trim().length < 3) e.name = "El nombre es muy corto.";
  if (!f.description.trim()) e.description = "Escribe una descripción.";
  else if (f.description.length > MAX_DESC) e.description = `Máximo ${MAX_DESC} caracteres.`;
  const price = Number(f.price);
  if (f.price === "" || !(price > 0)) e.price = "Indica un precio mayor que 0.";
  const cost = Number(f.cost);
  if (f.cost !== "" && (cost < 0 || Number.isNaN(cost))) e.cost = "El costo no puede ser negativo.";
  else if (f.cost !== "" && price > 0 && cost >= price) e.cost = "El costo es igual o mayor que el precio: venderías sin ganancia.";
  const weight = Number(f.weight);
  if (f.weight === "" || !(weight > 0)) e.weight = "Indica el peso de una unidad en kilos, por ejemplo 0.25. Lo usamos para calcular el envío a Cargo Trans.";
  else if (weight > 999) e.weight = "El peso es demasiado alto.";
  if (!f.variants.length) e.variants = "Agrega al menos una variante (aunque sea «Única»).";
  else {
    const names = f.variants.map((v) => v.name.trim().toLowerCase());
    if (names.some((n) => !n)) e.variants = "Hay una variante sin nombre.";
    else if (new Set(names).size !== names.length) e.variants = "Hay variantes repetidas.";
  }
  if (!f.main) e.main = "Sube la foto principal.";
  return e;
}

export function stockStatus(variants) {
  const total = variants.reduce((s, v) => s + (Number(v.stock) || 0), 0);
  if (total === 0) return { label: "Agotado", tone: "bad", total };
  if (total <= LOW_STOCK) return { label: "Stock bajo", tone: "warn", total };
  return { label: "Disponible", tone: "ok", total };
}

/** Producto de la API → estado del formulario. */
export const toForm = (p) => ({
  name: p.name ?? "",
  categoria: p.categoria ?? "joyeria",
  destacado: Boolean(p.destacado),
  description: p.description ?? "",
  price: p.price != null ? String(p.price) : "",
  cost: Number(p.precioFabricacion) ? String(p.precioFabricacion) : "",
  weight: Number(p.pesoKg) > 0 ? String(p.pesoKg) : "",
  variants: (p.tallas ?? []).map((t, i) => ({ key: t.id ?? i, id: t.id, name: t.name ?? t.nombre ?? "", stock: Number(t.stock ?? t.cantidad ?? 0) })),
  main: p.path || null,
  second: p.hoverPath || null,
});

/** Variantes del formulario → "tallas" como las espera la API. */
export const toTallas = (variants) => variants.map((v) => ({ ...(v.id ? { id: v.id } : {}), name: v.name.trim(), stock: Number(v.stock) || 0 }));
