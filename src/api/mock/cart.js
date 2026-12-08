/**
 * Carrito mock persistido en localStorage (clave "valyrio:cart").
 * Replica la respuesta de GET /products/carrito/:usuarioId.
 */
import { db, delay } from "./db";
import { ENCARGO, unitPrice } from "../../store/lib/custom-order";

const KEY = "valyrio:cart";
const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};
const write = (items) => localStorage.setItem(KEY, JSON.stringify(items));

const findTalla = (product, talla) =>
  product.tallas.find((t) => t.name === talla || String(t.id) === String(talla));

/** Normaliza la personalización de una camiseta por encargo (versión, nombre y número opcionales). */
const cleanPersonalizacion = (product, p = {}) => {
  if (!product.porEncargo) return undefined;
  const version = product.versiones?.includes(p.version) ? p.version : product.versiones?.[0] ?? "aficion";
  const nombre = String(p.nombre ?? "").trim().toUpperCase().slice(0, ENCARGO.nombreMax);
  const numero = String(p.numero ?? "").replace(/\D/g, "").slice(0, 2);
  return { version, nombre, numero };
};
const sameLine = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

export const getCarrito = async () => {
  await delay(80);
  const items = read()
    .map((row) => {
      const p = db.products.find((x) => x.id === row.productoId);
      if (!p) return null;
      return {
        carritoItem_Id: row.id,
        productoId: p.id,
        nombre: p.name,
        descripcion: p.description,
        precio: p.porEncargo ? unitPrice(p.price, row.personalizacion) : p.price,
        encargo: Boolean(p.porEncargo),
        personalizacion: row.personalizacion,
        cantidad: row.cantidad,
        talla: row.talla,
        stock: findTalla(p, row.talla)?.stock ?? 0,
        path: p.path,
        hoverPath: p.hoverPath,
      };
    })
    .filter(Boolean);
  const total = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  return { carritoId: 1, total, items };
};

export const addCarrito = async (productId, cantidad, talla, personalizacion) => {
  await delay(120);
  const product = db.products.find((p) => String(p.id) === String(productId));
  if (!product) throw new Error("Producto no encontrado");
  const size = findTalla(product, talla);
  if (!size || size.stock <= 0) throw new Error("Esta talla está agotada");
  const items = read();
  const pers = cleanPersonalizacion(product, personalizacion);
  // Una línea por combinación de talla + personalización (dos dorsales distintos son dos líneas).
  const existing = items.find((i) => i.productoId === product.id && i.talla === size.name && sameLine(i.personalizacion, pers));
  if (existing) {
    existing.cantidad = Math.min(size.stock, existing.cantidad + Number(cantidad));
  } else {
    items.push({ id: Date.now(), productoId: product.id, talla: size.name, cantidad: Math.min(size.stock, Number(cantidad)), personalizacion: pers });
  }
  write(items);
  return { message: "Producto agregado al carrito" };
};

export const deleteItemCarrito = async (carritoItemId) => {
  await delay(80);
  write(read().filter((i) => i.id !== carritoItemId));
  return { message: "Item eliminado" };
};

export const updateItemCart = async (itemId, talla, cantidad, action) => {
  await delay(60);
  const items = read();
  const item = items.find((i) => i.id === itemId);
  if (!item) throw new Error("Item no encontrado");
  const product = db.products.find((p) => p.id === item.productoId);
  const max = findTalla(product, item.talla)?.stock ?? 1;
  if (action === "increment") item.cantidad = Math.min(max, item.cantidad + 1);
  else if (action === "decrement") item.cantidad = Math.max(1, item.cantidad - 1);
  else if (cantidad) item.cantidad = Math.min(max, Math.max(1, Number(cantidad)));
  write(items);
  return { message: "Carrito actualizado", cantidad: item.cantidad };
};

/** Solo mock: vacía el carrito después de un checkout simulado. */
export const clearCarrito = async () => {
  write([]);
};
