import { useEffect, useRef, useState } from "react";
import { Dialog, DialogActions, DialogContent } from "@mui/material";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import { toast } from "sonner";
import { getInvoiceById } from "../../api/invoice";
import { BRAND } from "../../config/app";
import { fmtDate, money } from "../lib/format";
import { printElement } from "../lib/export";
import { downloadInvoicePdf } from "../../store/lib/invoice-pdf";
import { INVOICE_LOGO } from "../../store/lib/invoice-logo";
import "../styles/invoice-doc.css";

/** Factura de una orden. "Imprimir / PDF" abre el diálogo del navegador (permite guardar como PDF). */
export default function InvoiceDialog({ facturaId, open, onClose }) {
  const [factura, setFactura] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const ref = useRef();

  const download = async () => {
    setSaving(true);
    try {
      await downloadInvoicePdf(factura);
    } catch {
      toast.error("No se pudo generar el PDF");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!open || !facturaId) return;
    setFactura(null);
    setError(null);
    getInvoiceById(facturaId)
      .then((f) => (f ? setFactura(f) : setError("No encontramos esta factura.")))
      .catch(() => setError("No se pudo cargar la factura."));
  }, [open, facturaId]);

  const items = factura?.facItems?.map((f) => f.orden_item_fk) ?? [];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth scroll="paper" aria-label="Factura">
      <DialogContent className="adm-portal" sx={{ p: { xs: 2.5, sm: 4 } }}>
        {error ? (
          <p className="adm-empty">{error}</p>
        ) : !factura ? (
          <div style={{ display: "grid", gap: 12 }}>
            {[40, 90, 160].map((h) => (
              <span key={h} className="adm-skel" style={{ blockSize: h }} />
            ))}
          </div>
        ) : (
          <article ref={ref} className="inv">
            <img className="inv__mark" src={INVOICE_LOGO} alt="" aria-hidden="true" />
            <header className="inv__head">
              <div>
                <img src={INVOICE_LOGO} alt="" width="46" height="46" />
                <div className="inv__brand">VALYRIO PLUS</div>
              </div>
              <div className="inv__title">
                <h2>Factura</h2>
                <div className="inv__folio">N.º {factura.folio}</div>
              </div>
            </header>

            <dl className="inv__facts">
              <div>
                <dt>Cliente</dt>
                <dd>{factura.nombreCliente}</dd>
              </div>
              <div>
                <dt>Fecha</dt>
                <dd>{fmtDate(factura.fecha, "DD MMM YYYY")}</dd>
              </div>
              <div>
                <dt>Pago</dt>
                <dd>{factura.metodoPago || "—"}</dd>
              </div>
              <div>
                <dt>Pedido</dt>
                <dd>VAL-{String(factura.orden_fk?.orderId ?? "").replace(/\D/g, "").padStart(6, "0")}</dd>
              </div>
            </dl>
            <p className="inv__ship">
              <span>Entrega</span>
              <b>{factura.direccion || "Retiro en tienda"}</b>
              {factura.telefono && <em> · {factura.telefono}</em>}
            </p>

            <ul className="inv__lines">
              {items.map((it, i) => (
                <li key={i}>
                  <div>
                    <div className="inv__name">{it.producto?.nombre}</div>
                    <div className="inv__sub">
                      {[it.talla?.nombre, `${it.cantidad} × ${money(it.precio_unitario_usd)}`].filter(Boolean).join(" · ")}
                    </div>
                  </div>
                  <span>{money(it.subtotal_usd)}</span>
                </li>
              ))}
              {factura.envio && (
                <li>
                  <div>
                    Envío{factura.envio.zona && <span className="inv__sub"> · {factura.envio.zona}</span>}
                  </div>
                  <span>{money(factura.envio.monto)}</span>
                </li>
              )}
              {factura.dedicatoria && (
                <li>
                  <div>
                    Dedicatoria escrita a mano
                    <div className="inv__sub inv__quote">“{factura.dedicatoria.mensaje}”</div>
                  </div>
                  <span>{money(factura.dedicatoria.monto)}</span>
                </li>
              )}
            </ul>
            <div className="inv__total">
              <span>Total a pagar</span>
              <b>{money(factura.total)}</b>
            </div>
            {factura.totalUsd != null && (
              <div className="inv__total">
                <span>Cobrado en PayPal (US$) · tasa C$ {factura.tasaCambio} por US$ 1</span>
                <b>US$ {factura.totalUsd.toFixed(2)}</b>
              </div>
            )}
            <footer className="inv__foot">
              <div>Gracias por tu compra</div>
              <small>
                {BRAND.store} · {BRAND.phone} · @{BRAND.instagramHandle}
              </small>
            </footer>
          </article>
        )}
      </DialogContent>
      <DialogActions className="adm-portal" sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <button type="button" className="adm-btn" onClick={onClose}>
          Cerrar
        </button>
        <button type="button" className="adm-btn" disabled={!factura} onClick={() => printElement(ref.current, `Factura ${factura?.folio ?? ""}`)}>
          <PrintOutlinedIcon /> Imprimir
        </button>
        <button type="button" className="adm-btn adm-btn--primary" disabled={!factura || saving} onClick={download}>
          <DownloadOutlinedIcon /> {saving ? "Generando…" : "Descargar PDF"}
        </button>
      </DialogActions>
    </Dialog>
  );
}
