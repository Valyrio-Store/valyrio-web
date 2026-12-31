import { BRAND } from "../../config/app";
import { formatAmount } from "../../lib/format-number";

// Precios en córdobas, como los publica la tienda en Instagram ("950 C$").
const CURRENCY_SYMBOL = { NIO: "C$", USD: "US$" };
const date = new Intl.DateTimeFormat("es-NI", { day: "2-digit", month: "short", year: "numeric" });

export const formatPrice = (value) => `${CURRENCY_SYMBOL[BRAND.currency] ?? BRAND.currency} ${formatAmount(value)}`;
export const formatDate = (value) => (value ? date.format(new Date(value)) : "");

/**
 * Metadatos de cada categoría. El backend guarda las variantes en "tallas";
 * aquí definimos cómo se llaman en cada categoría y qué detalles mostrar.
 */
export const CATEGORY_META = {
  lentes: {
    label: "Lentes",
    icon: "glasses",
    variant: "Tipo de mica",
    blurb: "Blue block, fotocromáticos y de sol",
    details:
      "Micas con filtro de luz azul o fotocromáticas y protección UV400. Incluyen estuche y lanilla; ajuste gratis de plaquetas en tienda.",
    guide: "¿Necesitas graduación? Tráenos tu receta a la tienda en Altamira y montamos tus micas en 48 h.",
  },
  joyeria: {
    label: "Joyería",
    icon: "gem",
    variant: "Medida",
    blurb: "Anillos de plata 925, pulseras y collares",
    details:
      "Plata esterlina 925 y acero inoxidable que no se oxidan ni manchan la piel. Incluye estuche y tarjeta de dedicatoria.",
    guide:
      "Nuestros anillos son ajustables o unitalla. Si buscas una medida exacta, escríbenos y te ayudamos a encontrarla.",
  },
  relojes: {
    label: "Relojes",
    icon: "watch",
    variant: "Versión",
    blurb: "Acero inoxidable con caja de presentación",
    details:
      "Acero inoxidable, maquinaria de cuarzo y resistencia al agua. Incluyen caja de presentación, batería extra y ajustador de correa.",
    guide: "El brazalete se ajusta en tienda sin costo, o usa el ajustador que viene en la caja.",
  },
  perfumes: {
    label: "Perfumes",
    icon: "perfume",
    variant: "Presentación",
    blurb: "Fragancias de diseñador, originales",
    details: "Perfumes originales, sellados de fábrica y con su caja. Te enviamos foto del lote antes de entregar.",
    guide: "100 ml rinde unas 1,000 atomizaciones. ¿Buscas otra fragancia? Pregúntanos por WhatsApp, la conseguimos.",
  },
  billeteras: {
    label: "Billeteras",
    icon: "wallet",
    variant: "Modelo",
    blurb: "Billeteras para caballero",
    details: "Cuero sintético resistente, costuras reforzadas y espacio para tarjetas, billetes y documentos.",
    guide: "Medida cerrada aproximada: 11.5 × 9.5 cm, cabe en el bolsillo del pantalón.",
  },
  // Línea Valyrio Store: camisetas de fútbol que se piden por encargo (ver lib/custom-order.js).
  camisetas: {
    label: "Camisetas",
    icon: "shirt",
    variant: "Talla",
    encargo: true,
    blurb: "Clubes y selecciones, por encargo",
    details:
      "Camisetas de clubes y selecciones, de temporada y retro. Se piden por encargo: eliges talla, versión y, si quieres, nombre y número.",
    guide:
      "Ancho de pecho aproximado: S 48 cm · M 51 cm · L 54 cm · XL 57 cm · XXL 60 cm. La versión jugador queda más ajustada; si dudas, pide una talla más.",
  },
};

export const CATEGORY_LABELS = Object.fromEntries(Object.entries(CATEGORY_META).map(([k, v]) => [k, v.label]));
export const variantLabel = (categoria) => CATEGORY_META[categoria]?.variant ?? "Opción";

export const isNew = (product, days = 21) =>
  product?.fecha_de_publicacion &&
  Date.now() - new Date(product.fecha_de_publicacion).getTime() < days * 864e5;

export const ORDER_STATUS = {
  pending_payment: { label: "Pago pendiente", tone: "warn" },
  confirmed: { label: "Confirmado", tone: "accent" },
  preparing: { label: "Preparando", tone: "accent" },
  out_for_delivery: { label: "En camino", tone: "accent" },
  delivered: { label: "Entregado", tone: "success" },
  cancelled: { label: "Cancelado", tone: "danger" },
};

/** "US$ 58.64 · tasa C$ 37 por US$ 1": la segunda línea del total en pedidos pagados con PayPal. */
export const formatUsdTotal = (totalUsd, exchangeRate) =>
  `US$ ${Number(totalUsd).toFixed(2)}${exchangeRate ? ` · tasa C$ ${exchangeRate} por US$ 1` : ""}`;
