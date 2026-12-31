import { Api, unwrap } from "./base-api";

/** Factura de la API → forma que muestra el diálogo de facturas del admin. */
export const getInvoiceById = async (id) => {
  const f = unwrap(await Api.get(`/invoices/${id}`));
  return {
    factura_pk: f.id,
    folio: f.folio,
    fecha: f.issuedAt,
    nombreCliente: f.customerName,
    telefono: f.phone,
    direccion: f.address,
    metodoPago: f.paymentMethod === "whatsapp" ? "WhatsApp" : f.paymentMethod === "paypal" ? "PayPal" : f.paymentMethod,
    total: Number(f.total),
    totalUsd: f.totalUsd == null ? null : Number(f.totalUsd),
    tasaCambio: f.exchangeRate == null ? null : Number(f.exchangeRate),
    envio: f.shipping?.amount > 0 ? { zona: f.shipping.zone, monto: Number(f.shipping.amount) } : null,
    dedicatoria: f.dedication ? { mensaje: f.dedication.message, monto: Number(f.dedication.amount) } : null,
    orden_fk: { orderId: `#${f.orderId}`, estado: "confirmed", payerEmail: "" },
    facItems: f.items.map((it) => ({
      orden_item_fk: {
        cantidad: it.quantity,
        precio_unitario_usd: Number(it.unitPrice),
        subtotal_usd: Number(it.subtotal),
        producto: { nombre: it.productName, path: it.imageUrl ?? "" },
        talla: it.size ? { nombre: it.size } : null,
      },
    })),
  };
};

// Las facturas las emite la API sola al confirmar el pedido; ya no se crean desde el front.
export const createInvoice = async () => {
  throw new Error("Las facturas se emiten automáticamente al confirmar el pedido");
};
export const getInvoices = async () => [];
export const getSales = async () => [];
