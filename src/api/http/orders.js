import { Api, unwrap } from "./base-api";

/** Pedido de la API → forma que consume la UI (campos legados en español + los nuevos de seguimiento). */
export const toOrder = (o) => ({
  orden_pk: o.id,
  orderId: o.code,
  code: o.code,
  createdAt: o.createdAt,
  // La tienda trabaja en córdobas; `totalNio` es el monto canónico aunque se haya cobrado en dólares.
  total: Number(o.totalNio ?? o.total),
  moneda: "NIO",
  // Solo PayPal: lo cobrado en dólares y la tasa usada.
  totalUsd: o.paymentMethod === "paypal" ? Number(o.total) : null,
  tasaCambio: o.paymentMethod === "paypal" && o.exchangeRate ? Number(o.exchangeRate) : null,
  estado: o.status,
  status: o.status,
  nextStatuses: o.nextStatuses ?? [],
  timeline: o.timeline ?? [],
  paymentMethod: o.paymentMethod,
  delivery: o.delivery ?? { address: o.deliveryAddress ?? null, phone: null, notes: null },
  courier: o.courier ?? null,
  customer: o.customer ?? null,
  shipping: o.shipping ?? null,
  dedicatoria: o.dedication ?? null, // { message, amountNio } o null
  refundPending: Boolean(o.refundPending),
  tipo: "tienda",
  factura: o.invoiceId ? { factura_pk: o.invoiceId } : null,
  ordenItem: (o.items ?? []).map((it) => ({
    orden_item_pk: it.id,
    producto_fk: it.productId,
    cantidad: it.quantity,
    precio_unitario_usd: Number(it.unitPrice),
    subtotal_usd: Number(it.subtotal),
    producto: { producto_pk: it.productId, nombre: it.productName, path: it.imageUrl ?? "", hoverPath: "" },
    talla: it.size ? { nombre: it.size } : null,
  })),
});

/** Fila del listado del admin: lo que antes mandaba la API vieja (`codigo`, `cliente`, `monto`…) + los campos nuevos. */
const toRow = (o) => ({
  id: o.id,
  factura: o.invoiceId ?? null,
  codigo: o.code,
  cliente: o.customer?.name ?? "—",
  correo: o.customer?.email ?? "",
  productos: (o.products ?? []).join(", "),
  cantidad: o.itemCount ?? 0,
  estado: o.status,
  monto: `${Number(o.totalNio ?? o.total).toFixed(2)} NIO`,
  total: Number(o.totalNio ?? o.total),
  tipo: "tienda",
  fecha: o.createdAt,
  metodoPago: o.paymentMethod,
  motorizado: o.courier ?? null,
  direccion: o.deliveryAddress ?? null,
  dedicatoria: Boolean(o.hasDedication),
});

const PAGE = 100;

/** Recorre todas las páginas de un listado paginado (la tienda es pequeña: unos cientos de pedidos). */
const fetchAll = async (path, params = {}) => {
  const rows = [];
  for (let page = 1; page <= 50; page++) {
    const { data } = await Api.get(path, { params: { ...params, page, limit: PAGE } });
    rows.push(...data.data);
    if (rows.length >= data.meta.total || data.data.length === 0) break;
  }
  return rows;
};

/** Mis pedidos con sus productos (el listado no trae los artículos, así que se pide el detalle). */
export const getUserOrders = async () => {
  const page = await Api.get("/me/orders", { params: { limit: 20 } });
  const details = await Promise.all(page.data.data.map((o) => Api.get(`/orders/${o.id}`).then(unwrap)));
  return { ordenes: details.map(toOrder) };
};

export const getAllOrders = async (filters = {}) => ({ data: (await fetchAll("/orders", filters)).map(toRow) });

export const getOrderCounts = async () => unwrap(await Api.get("/orders/counts"));

export const getOrderDetail = async (id) => toOrder(unwrap(await Api.get(`/orders/${id}`)));

export const updateOrderStatus = async (id, status, note) =>
  toOrder(unwrap(await Api.patch(`/orders/${id}/status`, { status, ...(note ? { note } : {}) })));

export const assignCourier = async (id, courierId) =>
  toOrder(unwrap(await Api.patch(`/orders/${id}/courier`, { courierId: courierId ?? null })));

/** Entregas del motorizado. Sin `status` trae solo las pendientes de entregar. */
export const getMyDeliveries = async (status) => {
  const rows = await fetchAll("/me/deliveries", status ? { status } : {});
  const details = await Promise.all(rows.map((o) => Api.get(`/orders/${o.id}`).then(unwrap)));
  return details.map(toOrder);
};

/** Encargos de camisetas: la API todavía no los maneja. */
export const getCustomOrders = async () => ({ ordenes: [] });
export const updateCustomOrder = async () => {
  throw new Error("Encargos: la API todavía no guarda la etapa de producción");
};

const deliveryFrom = ({ direccion, zona, telefono, notas }) => ({
  address: [direccion, zona?.name].filter(Boolean).join(", "),
  zoneId: Number(zona?.id),
  phone: telefono,
  ...(notas ? { notes: notas } : {}),
});

/** Pedido para coordinar el pago por WhatsApp. Devuelve el pedido y el link con el mensaje listo. */
export const createOrder = async ({ cliente, dedicatoria }) => {
  const { order, whatsappUrl } = unwrap(
    await Api.post("/orders", { paymentMethod: "whatsapp", delivery: deliveryFrom(cliente), ...(dedicatoria ? { dedication: dedicatoria } : {}) })
  );
  return { ...toOrder(order), whatsappUrl };
};

/** Paso 1 de PayPal: la API calcula el monto desde el carrito y crea la orden en PayPal. */
export const createPaypalOrder = async (cliente, dedicatoria) =>
  unwrap(await Api.post("/payments/paypal", { delivery: deliveryFrom(cliente), ...(dedicatoria ? { dedication: dedicatoria } : {}) })).id;

/** Paso 2 de PayPal: la API verifica el pago y crea el pedido. */
export const capturePaypalOrder = async (paypalOrderId) =>
  toOrder(unwrap(await Api.post(`/payments/paypal/${paypalOrderId}/capture`)));
