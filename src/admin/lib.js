import dayjs from "dayjs";
import "dayjs/locale/es";
const nio = new Intl.NumberFormat("es-NI", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

dayjs.locale("es");

/** Todos los montos de la tienda están en córdobas: "C$ 1,250". */
export const money = (v) => `C$ ${nio.format(Number(v) || 0)}`;

/** La API envía el monto como texto ("900.00 NIO"); el mock además manda `total` numérico. */
export const amountOf = (orden) =>
  typeof orden?.total === "number" ? orden.total : parseFloat(String(orden?.monto ?? "").replace(/[^\d.-]/g, "")) || 0;

export const ORDER_STATUS = {
  COMPLETED: { label: "Completada", tone: "ok" },
  Pendiente: { label: "Pendiente", tone: "warn" },
  PENDING: { label: "Pendiente", tone: "warn" },
  FAILED: { label: "Fallida", tone: "bad" },
};
export const statusOf = (estado) => ORDER_STATUS[estado] ?? { label: estado ?? "—", tone: "" };
export const isPaid = (orden) => orden?.estado === "COMPLETED";

/** Etapas de un encargo de camisetas, en orden. */
export const ETAPAS = [
  { id: "confirmado", label: "Confirmado", hint: "Anticipo recibido, falta pedir al proveedor" },
  { id: "produccion", label: "En producción", hint: "Pedido al proveedor / estampado" },
  { id: "listo", label: "Listo para entregar", hint: "En tienda, avisar al cliente" },
  { id: "entregado", label: "Entregado", hint: "Saldo cobrado y camiseta entregada" },
];
export const etapaIndex = (id) => Math.max(0, ETAPAS.findIndex((e) => e.id === id));

/** Unidades con las que un producto cuenta como "stock bajo". */
export const LOW_STOCK = 3;

/** Stock por variante. Con la API real llega solo el nombre de la talla (sin cantidad). */
export const stockRows = (p) =>
  p?.stockPorTalla ??
  (p?.tallas ?? []).map((t) =>
    typeof t === "string" ? { name: t, stock: null } : { name: t.name ?? t.nombre, stock: Number(t.stock ?? t.cantidad ?? 0) }
  );
export const totalStock = (p) => {
  const rows = stockRows(p);
  return rows.some((r) => r.stock === null) ? null : rows.reduce((s, r) => s + r.stock, 0);
};

/** Disponible / Stock bajo / Agotado / Por encargo. */
export const stockState = (p) => {
  if (p?.porEncargo) return { id: "encargo", label: "Por encargo", tone: "info" };
  const total = totalStock(p);
  if (p?.estado === "Agotado" || total === 0) return { id: "agotado", label: "Agotado", tone: "bad" };
  if (total !== null && total <= LOW_STOCK) return { id: "bajo", label: "Stock bajo", tone: "warn" };
  return { id: "disponible", label: "Disponible", tone: "ok" };
};

export const fmtDate = (d, f = "DD MMM YYYY") => (d ? dayjs(d).format(f) : "—");
export const fromNow = (d) => {
  if (!d) return "—";
  const days = dayjs().startOf("day").diff(dayjs(d).startOf("day"), "day");
  if (days <= 0) return "Hoy";
  if (days === 1) return "Ayer";
  if (days < 30) return `Hace ${days} días`;
  return fmtDate(d);
};

/** Descarga filas como CSV (abre bien en Excel con acentos). */
export function downloadCsv(filename, rows) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(esc).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Imprime (o guarda como PDF) solo un elemento. Copia los estilos de la página a un iframe,
 * así los gráficos SVG y los estilos de MUI salen igual que en pantalla.
 */
export function printElement(el, title = "Valyrio Plus") {
  if (!el) return;
  const css = [...document.styleSheets]
    .map((s) => {
      try {
        return [...s.cssRules].map((r) => r.cssText).join("\n");
      } catch {
        return "";
      }
    })
    .join("\n");
  const iframe = document.createElement("iframe");
  Object.assign(iframe.style, { position: "fixed", right: 0, bottom: 0, width: 0, height: 0, border: 0 });
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument;
  doc.open();
  doc.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><base href="${location.origin}/">
<title>${title}</title><style>${css}</style>
<style>@page{margin:14mm} html,body{background:#fff!important;margin:0} *{-webkit-print-color-adjust:exact;print-color-adjust:exact} .no-print{display:none!important}
.MuiBarElement-root{fill:#3f3f3a!important} .MuiChartsGrid-line,.MuiChartsAxis-line,.MuiChartsAxis-tick{stroke:#e4e3df!important} .MuiChartsAxis-tickLabel{fill:#85847d!important}</style>
</head><body class="adm-portal">${el.outerHTML}</body></html>`);
  doc.close();
  setTimeout(() => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => iframe.remove(), 1500);
  }, 450);
}
