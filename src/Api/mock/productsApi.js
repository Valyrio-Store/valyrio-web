import { db, delay, clone } from "./db";

const toListItem = (p) => ({ ...clone(p), tallas: p.tallas.map((t) => t.name) });
const syncEstado = (p) => {
  const stock = p.tallas.reduce((s, t) => s + Number(t.stock || 0), 0);
  p.estado = stock > 0 ? "Disponible" : "Agotado";
};
const fileToUrl = (f) => (f instanceof File ? URL.createObjectURL(f) : f || "");
const normalizeTallas = (tallas = []) =>
  tallas.map((t, i) => ({
    id: t.id ?? Date.now() + i,
    name: t.name ?? t.nombre,
    stock: Number(t.stock ?? t.cantidad ?? 0),
  }));

export const getAllProuducs = async () => {
  await delay();
  return db.products.map(toListItem);
};

export const getProuductById = async (id) => {
  await delay(150);
  const product = db.products.find((p) => String(p.id) === String(id) || p.slug === id);
  if (!product) {
    const error = new Error("Product not found");
    error.status = 404;
    throw error;
  }
  return clone(product);
};

export const createProduct = async (nombre, descripcion, precioVenta, estado, tallas, images = []) => {
  await delay();
  const id = Math.max(0, ...db.products.map((p) => p.id)) + 1;
  const product = {
    id,
    slug: `producto-${id}`,
    name: nombre,
    categoria: "camisetas",
    description: descripcion,
    price: Number(precioVenta),
    precioFabricacion: 0,
    estado,
    path: fileToUrl(images[0]),
    hoverPath: fileToUrl(images[1]),
    fecha_de_publicacion: new Date().toISOString(),
    tallas: normalizeTallas(tallas),
    destacado: false,
    etiqueta: "Nuevo",
  };
  syncEstado(product);
  db.products.push(product);
  return { message: "Producto creado correctamente", producto: clone(product) };
};

export const updateProduct = async (id, updatedData) => {
  await delay();
  const product = db.products.find((p) => String(p.id) === String(id));
  if (!product) throw new Error("Producto no encontrado");
  const { name, description, price, precioFabricacion, tallas, path, hoverPath, estado } = updatedData;
  Object.assign(product, {
    name: name ?? product.name,
    description: description ?? product.description,
    price: Number(price ?? product.price),
    precioFabricacion: Number(precioFabricacion ?? product.precioFabricacion),
    estado: estado ?? product.estado,
    path: path ? fileToUrl(path) : product.path,
    hoverPath: hoverPath ? fileToUrl(hoverPath) : product.hoverPath,
    tallas: tallas ? normalizeTallas(tallas) : product.tallas,
  });
  syncEstado(product);
  return clone(product);
};

export const deleteProduct = async (id) => {
  await delay();
  db.products = db.products.filter((p) => String(p.id) !== String(id));
  return { message: "Producto eliminado" };
};

export const resumenInvetario = async () => {
  await delay(120);
  return {
    totalProductos: db.products.length,
    disponibles: db.products.filter((p) => p.estado === "Disponible").length,
    agotados: db.products.filter((p) => p.estado === "Agotado").length,
  };
};
