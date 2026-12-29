import { BRAND } from "../../config/app";
import { formatDate, formatPrice } from "./format";

/** Genera y descarga la factura en PDF a partir de la factura normalizada de `getInvoiceById`. */
export async function downloadInvoicePdf(f) {
  // jsPDF pesa bastante: solo se carga cuando alguien descarga una factura.
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const left = 48;
  const right = doc.internal.pageSize.getWidth() - 48;
  const ink = [20, 20, 20];
  const gray = [110, 110, 110];

  doc.setTextColor(...ink).setFont("helvetica", "bold").setFontSize(18).text(BRAND.name, left, 64);
  doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(...gray);
  doc.text(`${BRAND.store}, ${BRAND.city}`, left, 82);
  doc.setFont("helvetica", "bold").setFontSize(13).setTextColor(...ink).text(f.folio, right, 64, { align: "right" });
  doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(...gray).text(formatDate(f.fecha), right, 82, { align: "right" });

  const facts = [
    ["CLIENTE", [f.nombreCliente, f.telefono].filter(Boolean).join("\n")],
    ["ENTREGA", f.direccion || "Retiro en tienda"],
    ["METODO DE PAGO", f.metodoPago || "-"],
  ];
  const colW = (right - left) / 3;
  facts.forEach(([label, value], i) => {
    const x = left + i * colW;
    doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(...gray).text(label, x, 130);
    doc.setFontSize(10).setTextColor(...ink).text(doc.splitTextToSize(value, colW - 14), x, 146);
  });

  const items = f.facItems.map((r) => r.orden_item_fk);
  const body = items.map((it) => [
    `${it.producto?.nombre ?? ""}${it.talla?.nombre ? ` - ${it.talla.nombre}` : ""}`,
    String(it.cantidad),
    formatPrice(it.subtotal_usd),
  ]);
  if (f.envio) body.push([`Envio${f.envio.zona ? ` - ${f.envio.zona}` : ""}`, "", formatPrice(f.envio.monto)]);
  if (f.dedicatoria) {
    body.push([`Dedicatoria escrita a mano\n"${f.dedicatoria.mensaje}"`, "", formatPrice(f.dedicatoria.monto)]);
  }

  autoTable(doc, {
    startY: 210,
    margin: { left, right: 48 },
    head: [["Producto", "Cant.", "Subtotal"]],
    body,
    foot: [["Total", "", formatPrice(f.total)]],
    theme: "plain",
    styles: { font: "helvetica", fontSize: 10, textColor: ink, cellPadding: { top: 8, bottom: 8, left: 0, right: 6 } },
    headStyles: { fontSize: 8, textColor: gray, fontStyle: "normal", lineWidth: { bottom: 0.7 }, lineColor: [210, 210, 210] },
    footStyles: { fontSize: 12, fontStyle: "bold", textColor: ink, lineWidth: { top: 0.7 }, lineColor: [210, 210, 210] },
    columnStyles: { 1: { halign: "right", cellWidth: 50 }, 2: { halign: "right", cellWidth: 110 } },
    didParseCell: (d) => {
      if (d.section !== "head" && d.section !== "foot" && d.row.index < body.length) d.cell.styles.lineWidth = { bottom: 0.4 };
      if (d.cell.styles.lineWidth?.bottom === 0.4) d.cell.styles.lineColor = [230, 230, 230];
      if (d.column.index === 1 || d.column.index === 2) d.cell.styles.halign = "right";
    },
  });

  doc.save(`${f.folio}.pdf`);
}
