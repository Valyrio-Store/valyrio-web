import { Api, unwrap } from "./base-api";

/** Respaldo para respuestas sin `category`: se deduce del nombre. */
const CATEGORY_RULES = [
  ["lentes", /lente|gafa|blue block|fotocrom/i],
  ["relojes", /reloj|watch/i],
  ["perfumes", /perfume|fragancia|eau de/i],
  ["billeteras", /billetera|cartera/i],
  ["camisetas", /camiseta|jersey/i],
];
export const inferCategory = (name = "") => CATEGORY_RULES.find(([, re]) => re.test(name))?.[0] ?? "joyeria";

const ESTADO = { available: "Disponible", sold_out: "Agotado", archived: "Archivado" };
const ESTADO_API = { Disponible: "available", Agotado: "sold_out", Archivado: "archived" };

/** Producto de la API → forma que consume la UI (campos en español, `tallas`, `path`, `hoverPath`…). */
const toProduct = (p) => ({
  id: p.id,
  slug: String(p.id),
  name: p.name,
  // Productos viejos sin categoría guardada: se deduce del nombre.
  categoria: p.category ?? inferCategory(p.name),
  description: p.description,
  price: Number(p.price),
  precioFabricacion: Number(p.manufacturingCost ?? 0),
  pesoKg: Number(p.weightKg ?? 0),
  estado: ESTADO[p.status] ?? p.status,
  path: p.images?.[0] ?? "",
  hoverPath: p.images?.[1] ?? "",
  images: p.images ?? [],
  fecha_de_publicacion: p.publishedAt,
  tallas: (p.sizes ?? []).map((s) => ({ id: s.id, name: s.name, stock: Number(s.stock) })),
  destacado: Boolean(p.featured),
  etiqueta: null,
});

/** En el listado `tallas` trae solo los nombres; `stockPorTalla` es para el admin. */
const toListItem = (p) => {
  const product = toProduct(p);
  return {
    ...product,
    tallas: product.tallas.map((t) => t.name),
    stockPorTalla: product.tallas.map((t) => ({ name: t.name, stock: t.stock })),
  };
};

export const getProducts = async () => unwrap(await Api.get("/products")).map(toListItem);

export const getProductById = async (id) => toProduct(unwrap(await Api.get(`/products/${id}`)));

const sizesPayload = (tallas = []) =>
  JSON.stringify(
    tallas.map((t) => ({ name: t.name ?? t.nombre, stock: Number(t.stock ?? t.cantidad ?? 0) }))
  );

const appendFiles = (form, images = []) =>
  images.forEach((image) => image instanceof File && form.append("images", image));

/** `extra` (opcional): { precioFabricacion } desde el formulario del admin. */
export const createProduct = async (nombre, descripcion, precioVenta, estado, tallas, images = [], extra = {}) => {
  const form = new FormData();
  form.append("name", nombre);
  form.append("description", descripcion);
  if (extra.categoria) form.append("category", extra.categoria);
  form.append("featured", String(Boolean(extra.destacado)));
  form.append("price", String(precioVenta));
  form.append("manufacturingCost", String(extra.precioFabricacion ?? 0));
  form.append("weightKg", String(extra.pesoKg ?? 0));
  if (ESTADO_API[estado]) form.append("status", ESTADO_API[estado]);
  form.append("sizes", sizesPayload(tallas));
  appendFiles(form, images);
  const response = await Api.post("/products", form, { headers: { "Content-Type": "multipart/form-data" } });
  return { message: "Producto creado correctamente", producto: toProduct(unwrap(response)) };
};

export const updateProduct = async (id, updatedData) => {
  const { name, description, categoria, destacado, price, precioFabricacion, pesoKg, tallas, path, hoverPath, estado } = updatedData;
  const images = [path, hoverPath].filter(Boolean);
  const form = new FormData();
  form.append("name", name);
  form.append("description", description);
  if (categoria) form.append("category", categoria);
  form.append("featured", String(Boolean(destacado)));
  form.append("price", String(price));
  form.append("manufacturingCost", String(precioFabricacion ?? 0));
  form.append("weightKg", String(pesoKg ?? 0));
  if (ESTADO_API[estado]) form.append("status", ESTADO_API[estado]);
  form.append("sizes", sizesPayload(tallas));
  form.append("keepImages", JSON.stringify(images.filter((img) => typeof img === "string")));
  appendFiles(form, images);
  const response = await Api.put(`/products/${id}`, form, { headers: { "Content-Type": "multipart/form-data" } });
  return toProduct(unwrap(response));
};

/** En la API "eliminar" archiva el producto (los pedidos viejos siguen mostrándolo). */
export const deleteProduct = async (id) => {
  await Api.delete(`/products/${id}`);
  return { message: "Producto archivado" };
};

export const getInventorySummary = async () => {
  const s = unwrap(await Api.get("/products/inventory-summary"));
  return { totalProductos: s.total, disponibles: s.available, agotados: s.soldOut };
};
