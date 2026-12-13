import { Api, unwrap } from "./base-api";

/** Carrito de la API → forma que consume la UI (`carritoItem_Id`, `precio`, `cantidad`, `talla`…). */
const toCart = (cart) => ({
  carritoId: cart.id,
  total: Number(cart.total),
  items: cart.items.map((i) => ({
    carritoItem_Id: i.id,
    productoId: i.productId,
    nombre: i.name,
    descripcion: i.description,
    precio: Number(i.unitPrice),
    encargo: false,
    cantidad: i.quantity,
    talla: i.size?.name ?? null,
    // La API valida el stock al agregar/cambiar cantidad; aquí solo limitamos el selector de la UI.
    stock: 99,
    path: i.imageUrl ?? "",
    hoverPath: i.hoverImageUrl ?? "",
  })),
});

const hasSession = () => Boolean(localStorage.getItem("token"));
const EMPTY = { carritoId: null, total: 0, items: [] };

// Sin sesión no hay carrito (la API lo guarda por usuario): se devuelve vacío y al agregar se pide iniciar sesión.
export const getCart = async () => (hasSession() ? toCart(unwrap(await Api.get("/cart"))) : EMPTY);

export const addToCart = async (productId, cantidad, talla) => {
  if (!hasSession()) {
    const error = new Error("Inicia sesión para agregar productos al carrito");
    error.status = 401;
    throw error;
  }
  await Api.post("/cart/items", { productId: Number(productId), quantity: cantidad, size: talla });
};

export const updateCartItem = async (itemId, _talla, cantidad) => {
  await Api.patch(`/cart/items/${itemId}`, { quantity: cantidad });
};

export const removeCartItem = async (itemId) => {
  await Api.delete(`/cart/items/${itemId}`);
};

// El carrito se vacía solo cuando el pedido se crea o el pago se captura; no hay endpoint propio.
export const clearCart = async () => {};
