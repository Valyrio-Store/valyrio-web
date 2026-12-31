import { BRAND } from "../../config/app";
import { formatDate, formatPrice, formatUsdTotal } from "./format";

const GOLD = [155, 116, 38];
const INK = [26, 24, 20];
const GRAY = [125, 120, 112];
const LABEL = [154, 143, 120];
const RULE = [217, 207, 182];
const RULE_SOFT = [236, 231, 218];

/**
 * Genera y descarga la factura en PDF (diseño editorial: mucho aire, título dorado, emblema de marca de agua)
 * a partir de la factura normalizada de `getInvoiceById`.
 */
export async function downloadInvoicePdf(f) {
  // jsPDF y el emblema pesan: solo se cargan cuando alguien descarga una factura.
  const [{ jsPDF }, { INVOICE_LOGO }] = await Promise.all([import("jspdf"), import("./invoice-logo")]);
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 52;
  const right = W - M;
  const color = (c) => doc.setTextColor(c[0], c[1], c[2]);
  const rule = (y, c = RULE) => doc.setDrawColor(c[0], c[1], c[2]).setLineWidth(0.6).line(M, y, right, y);
  const label = (text, x, y, align) => {
    doc.setFont("helvetica", "bold").setFontSize(7.5);
    color(LABEL);
    doc.text(text.toUpperCase(), x, y, { charSpace: 1.1, align });
  };

  // Marca de agua (solo en la primera página)
  doc.saveGraphicsState();
  doc.setGState(new doc.GState({ opacity: 0.05 }));
  doc.addImage(INVOICE_LOGO, "PNG", W - 250, 190, 380, 380);
  doc.restoreGraphicsState();

  // Cabecera
  doc.addImage(INVOICE_LOGO, "PNG", M, 50, 46, 46);
  doc.setFont("times", "normal").setFontSize(14);
  color(INK);
  doc.text("VALYRIO PLUS", M, 118, { charSpace: 1.4 });
  doc.setFont("times", "normal").setFontSize(42);
  color(GOLD);
  doc.text("Factura", right, 88, { align: "right" });
  doc.setFont("helvetica", "normal").setFontSize(9);
  color(GRAY);
  // charSpace rompe el align "right" de jsPDF: se calcula el ancho a mano.
  const folioText = `N.º ${f.folio}`;
  doc.text(folioText, right - doc.getTextWidth(folioText) - 0.9 * folioText.length, 110, { charSpace: 0.9 });
  rule(146);

  // Datos: cliente, fecha, pago, pedido
  const orderNumber = String(f.orden_fk?.orderId ?? "").replace(/\D/g, "");
  const cols = [
    ["Cliente", f.nombreCliente || "-", 150],
    ["Fecha", formatDate(f.fecha), 90],
    ["Pago", f.metodoPago || "-", 90],
    ["Pedido", orderNumber ? `VAL-${orderNumber.padStart(6, "0")}` : "-", 90],
  ];
  const gap = 18;
  const total = cols.reduce((s, c) => s + c[2], 0) + gap * (cols.length - 1);
  const scale = (right - M) / total;
  let x = M;
  cols.forEach(([name, value, w]) => {
    const cw = w * scale;
    label(name, x, 176);
    doc.setFont("helvetica", "bold").setFontSize(10);
    color(INK);
    doc.text(doc.splitTextToSize(value, cw - 4), x, 192);
    x += cw + gap * scale;
  });
  label("Entrega", M, 232);
  doc.setFont("helvetica", "bold").setFontSize(10);
  color(INK);
  const address = f.direccion || "Retiro en tienda";
  doc.text(address, M, 248);
  if (f.telefono) {
    const w = doc.getTextWidth(address);
    doc.setFont("helvetica", "normal");
    color(GRAY);
    doc.text(`  ·  ${f.telefono}`, M + w, 248);
  }

  // Líneas del pedido
  let y = 290;
  const ensure = (needed) => {
    if (y + needed <= H - 110) return;
    doc.addPage();
    y = M;
  };
  rule(y);
  y += 4;
  const line = (title, sub, amount, { serif = false } = {}) => {
    const subLines = sub ? doc.splitTextToSize(sub, right - M - 120) : [];
    const h = (serif ? 38 : 28) + (subLines.length ? subLines.length * 12 : 0);
    ensure(h + 8);
    doc.setFont(serif ? "times" : "helvetica", "normal").setFontSize(serif ? 14 : 10);
    color(INK);
    const titleY = y + (serif ? 24 : 20);
    doc.text(title, M, titleY);
    if (subLines.length) {
      doc.setFont("helvetica", "normal").setFontSize(9);
      color(GRAY);
      doc.text(subLines, M, titleY + 15);
    }
    doc.setFont("helvetica", "normal").setFontSize(serif ? 12 : 10);
    color(INK);
    doc.text(amount, right, titleY, { align: "right" });
    y += h;
    rule(y, RULE_SOFT);
    y += 4;
  };

  f.facItems.forEach((r) => {
    const it = r.orden_item_fk;
    const detail = [it.talla?.nombre, `${it.cantidad} × ${formatPrice(it.precio_unitario_usd)}`].filter(Boolean).join("  ·  ");
    line(it.producto?.nombre ?? "", detail, formatPrice(it.subtotal_usd), { serif: true });
  });
  if (f.envio) line(`Envío${f.envio.zona ? `  ·  ${f.envio.zona}` : ""}`, "", formatPrice(f.envio.monto));
  if (f.dedicatoria) line("Dedicatoria escrita a mano", `"${f.dedicatoria.mensaje}"`, formatPrice(f.dedicatoria.monto));

  // Total
  ensure(70);
  rule(y - 4); // la última línea de detalle cierra con el trazo fuerte
  y += 6;
  label("Total a pagar", M, y + 36);
  doc.setFont("times", "normal").setFontSize(28);
  color(GOLD);
  doc.text(formatPrice(f.total), right, y + 40, { align: "right" });
  if (f.totalUsd != null) {
    doc.setFont("helvetica", "normal").setFontSize(9);
    color(GRAY);
    doc.text(`Cobrado en PayPal: ${formatUsdTotal(f.totalUsd, f.tasaCambio)}`, right, y + 56, { align: "right" });
  }
  rule(y + 64, RULE);

  // Pie (en la última página)
  doc.setFont("times", "normal").setFontSize(13);
  color(INK);
  doc.text("Gracias por tu compra", W / 2, H - 70, { align: "center" });
  doc.setFont("helvetica", "normal").setFontSize(8.5);
  color(GRAY);
  doc.text(`${BRAND.store}  ·  ${BRAND.phone}  ·  @${BRAND.instagramHandle}`, W / 2, H - 52, { align: "center" });

  doc.save(`${f.folio}.pdf`);
}
