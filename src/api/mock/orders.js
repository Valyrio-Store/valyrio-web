import { db, delay, clone, currentUserId } from "./db";
import { deliveryWindow } from "../../store/lib/custom-order";

export const getUserOrders = async () => {
  await delay();
  const uid = currentUserId();
  return { ordenes: clone(db.orders.filter((o) => o.usuario_fk === uid)) };
};

export const getAllOrders = async () => {
  await delay();
  return {
    data: db.orders.map((orden) => ({
      factura: orden.factura?.factura_pk,
      codigo: orden.orderId,
      cliente: `${orden.usuario.persona.nombres} ${orden.usuario.persona.apellidos}`,
      productos: orden.ordenItem.map((i) => i.producto.nombre).join(", "),
      cantidad: orden.ordenItem.reduce((s, i) => s + i.cantidad, 0),
      estado: orden.estado,
      monto: `${orden.total.toFixed(2)} ${orden.moneda || "NIO"}`,
      tipo: orden.tipo ?? "tienda",
      fecha: orden.createdAt,
      // Extras del mock para el admin (la API real solo envía los campos de arriba)
      id: orden.orden_pk,
      total: orden.total,
      etapa: orden.etapa,
      saldo: orden.saldo,
    })),
  };
};

/** Encargos de camisetas con su etapa y saldo (solo mock: la API aún no guarda etapas). */
export const getCustomOrders = async () => {
  await delay();
  return { ordenes: clone(db.orders.filter((o) => o.tipo === "encargo" && o.estado !== "FAILED")) };
};

/** Cambia la etapa de un encargo y/o registra el cobro del saldo. */
export const updateCustomOrder = async (ordenPk, { etapa, saldoPagado } = {}) => {
  await delay(200);
  const orden = db.orders.find((o) => o.orden_pk === Number(ordenPk));
  if (!orden) throw new Error("Encargo no encontrado");
  if (etapa) orden.etapa = etapa;
  if (saldoPagado) {
    orden.saldo = 0;
    orden.pago = "completo";
  }
  return clone(orden);
};

/** Solo mock: registra una orden simulada desde el checkout de la tienda. */
export const createOrder = async ({ items, cliente, plan }) => {
  await delay(600);
  const uid = currentUserId();
  const user = db.users.find((u) => u.usuario_pk === uid);
  const orden_pk = db.orders.length + 1;
  const ordenItem = items.map((it, idx) => ({
    orden_item_pk: 10000 + orden_pk * 10 + idx,
    producto_fk: it.productoId,
    cantidad: it.cantidad,
    precio_unitario_usd: it.precio,
    subtotal_usd: it.precio * it.cantidad,
    producto: { producto_pk: it.productoId, nombre: it.nombre, path: it.path, hoverPath: it.hoverPath },
    talla: { nombre: it.talla },
    personalizacion: it.personalizacion,
  }));
  const encargo = items.filter((i) => i.encargo).reduce((s, i) => s + i.precio * i.cantidad, 0);
  const orden = {
    orden_pk,
    orderId: `VY${Date.now().toString(36).toUpperCase()}`,
    usuario_fk: uid,
    estado: "COMPLETED",
    payerEmail: cliente?.correo || user?.correo,
    payerName: cliente?.nombre || `${user?.persona.nombres} ${user?.persona.apellidos}`,
    total: ordenItem.reduce((s, i) => s + i.subtotal_usd, 0),
    moneda: "NIO",
    createdAt: new Date().toISOString(),
    ordenItem,
    usuario: { persona: { nombres: user?.persona.nombres, apellidos: user?.persona.apellidos } },
    factura: null,
    tipo: encargo > 0 ? "encargo" : "tienda",
  };
  if (encargo > 0) {
    const [desde, hasta] = deliveryWindow();
    const saldo = plan === "anticipo" ? Math.round(encargo / 2) : 0;
    Object.assign(orden, {
      etapa: "confirmado",
      pago: plan === "anticipo" ? "anticipo" : "completo",
      anticipo: orden.total - saldo,
      saldo,
      entregaDesde: desde.toISOString(),
      entregaHasta: hasta.toISOString(),
    });
  }
  db.orders.unshift(orden);
  return clone(orden);
};
