import { useEffect, useRef, useState } from "react";
import { Dialog, DialogActions, DialogContent } from "@mui/material";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import { getInvoiceById } from "../../api/invoice";
import { BRAND } from "../../config/app";
import { LogoMark } from "../../store/components/layout/logo";
import { OrderStatus } from "./ui";
import { fmtDate, money } from "../lib/format";
import { printElement } from "../lib/export";

/** Factura de una orden. "Imprimir / PDF" abre el diálogo del navegador (permite guardar como PDF). */
export default function InvoiceDialog({ facturaId, open, onClose }) {
  const [factura, setFactura] = useState(null);
  const [error, setError] = useState(null);
  const ref = useRef();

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
          <article ref={ref} className="adm-doc">
            <header className="adm-row" style={{ justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
              <div className="adm-row" style={{ alignItems: "flex-start" }}>
                <LogoMark size={44} />
                <div>
                  <b style={{ fontSize: "1rem" }}>{BRAND.name}</b>
                  <div className="muted">
                    {BRAND.store}, {BRAND.city}
                  </div>
                  <div className="muted">
                    {BRAND.phone} · @{BRAND.instagramHandle}
                  </div>
                </div>
              </div>
              <div style={{ textAlign: "end" }}>
                <h2>Factura {factura.folio}</h2>
                <div className="muted">{fmtDate(factura.fecha, "DD [de] MMMM [de] YYYY")}</div>
                <div className="mono muted">Orden {factura.orden_fk?.orderId}</div>
                <div style={{ marginBlockStart: 4 }}>
                  <OrderStatus estado={factura.orden_fk?.estado} />
                </div>
              </div>
            </header>

            <dl>
              <div>
                <dt>Cliente</dt>
                <dd>
                  <b>{factura.nombreCliente}</b>
                  <br />
                  {factura.orden_fk?.payerEmail}
                  {factura.telefono && (
                    <>
                      <br />
                      {factura.telefono}
                    </>
                  )}
                </dd>
              </div>
              <div>
                <dt>Entrega</dt>
                <dd>{factura.direccion || "Retiro en tienda"}</dd>
              </div>
              <div>
                <dt>Método de pago</dt>
                <dd>{factura.metodoPago || "—"}</dd>
              </div>
            </dl>

            <table>
              <thead>
                <tr>
                  <th scope="col">Producto</th>
                  <th scope="col" data-align="end">
                    Cant.
                  </th>
                  <th scope="col" data-align="end">
                    Precio
                  </th>
                  <th scope="col" data-align="end">
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => (
                  <tr key={i}>
                    <td>
                      <div className="adm-row">
                        <img className="adm-thumb" src={it.producto?.path} alt="" />
                        <div>
                          <div className="adm-cell-main">{it.producto?.nombre}</div>
                          <div className="adm-cell-sub">{it.talla?.nombre}</div>
                        </div>
                      </div>
                    </td>
                    <td data-align="end">{it.cantidad}</td>
                    {/* En la base de datos los campos se llaman *_usd, pero los montos son córdobas */}
                    <td data-align="end">{money(it.precio_unitario_usd)}</td>
                    <td data-align="end">{money(it.subtotal_usd)}</td>
                  </tr>
                ))}
                {factura.envio && (
                  <tr>
                    <td colSpan={3}>
                      Envío{factura.envio.zona && <span className="muted"> ({factura.envio.zona})</span>}
                    </td>
                    <td data-align="end">{money(factura.envio.monto)}</td>
                  </tr>
                )}
                {factura.dedicatoria && (
                  <tr>
                    <td colSpan={3}>
                      Dedicatoria escrita a mano
                      <div className="adm-cell-sub" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                        “{factura.dedicatoria.mensaje}”
                      </div>
                    </td>
                    <td data-align="end">{money(factura.dedicatoria.monto)}</td>
                  </tr>
                )}
              </tbody>
            </table>
            <div className="adm-doc__total">
              <span className="muted">Total</span>
              <b>{money(factura.total)}</b>
            </div>
          </article>
        )}
      </DialogContent>
      <DialogActions className="adm-portal" sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <button type="button" className="adm-btn" onClick={onClose}>
          Cerrar
        </button>
        <button
          type="button"
          className="adm-btn adm-btn--primary"
          disabled={!factura}
          onClick={() => printElement(ref.current, `Factura ${factura?.folio ?? ""}`)}
        >
          <PrintOutlinedIcon /> Imprimir / PDF
        </button>
      </DialogActions>
    </Dialog>
  );
}
