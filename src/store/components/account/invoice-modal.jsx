import { useEffect, useRef, useState } from "react";
import { getInvoiceById } from "../../../api/invoice";
import { BRAND } from "../../../config/app";
import { useDialog } from "../../hooks/use-dialog";
import { printElement } from "../../../admin/lib/export";
import { formatDate } from "../../lib/format";
import { Button } from "../ui/button";
import { Icon } from "../ui/icon";
import { Price } from "../ui/price";
import styles from "./invoice-modal.module.css";

/** Factura de un pedido, para el cliente. "Imprimir / PDF" abre el diálogo del navegador (permite guardarla como PDF). */
export function InvoiceModal({ invoiceId, onClose }) {
  const open = Boolean(invoiceId);
  const dialog = useDialog(open, onClose);
  const [factura, setFactura] = useState(null);
  const [error, setError] = useState(false);
  const doc = useRef(null);

  useEffect(() => {
    if (!invoiceId) return;
    let alive = true;
    setFactura(null);
    setError(false);
    getInvoiceById(invoiceId)
      .then((f) => alive && (f ? setFactura(f) : setError(true)))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [invoiceId]);

  const items = factura?.facItems?.map((f) => f.orden_item_fk) ?? [];

  return (
    <dialog {...dialog} className={styles.dialog} aria-label="Factura">
      <div className={styles.bar}>
        <h2>Factura</h2>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Cerrar factura">
          <Icon name="close" />
        </button>
      </div>
      <div className={styles.body}>
        {error ? (
          <p className={styles.msg}>No pudimos cargar la factura. Inténtalo de nuevo en un momento.</p>
        ) : !factura ? (
          <p className={styles.msg} aria-busy="true">Cargando factura…</p>
        ) : (
          <article ref={doc} className={styles.doc}>
            <header className={styles.head}>
              <div>
                <b>{BRAND.name}</b>
                <div className={styles.muted}>
                  {BRAND.store}, {BRAND.city}
                </div>
              </div>
              <div className={styles.right}>
                <b>{factura.folio}</b>
                <div className={styles.muted}>{formatDate(factura.fecha)}</div>
              </div>
            </header>
            <dl className={styles.facts}>
              <div>
                <dt>Cliente</dt>
                <dd>
                  {factura.nombreCliente}
                  {factura.telefono && <><br />{factura.telefono}</>}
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
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Producto</th>
                  <th scope="col" className={styles.num}>Cant.</th>
                  <th scope="col" className={styles.num}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => (
                  <tr key={i}>
                    <td>
                      {it.producto?.nombre}
                      {it.talla?.nombre && <span className={styles.muted}> · {it.talla.nombre}</span>}
                    </td>
                    <td className={styles.num}>{it.cantidad}</td>
                    <td className={styles.num}><Price value={it.subtotal_usd} /></td>
                  </tr>
                ))}
                {factura.envio && (
                  <tr>
                    <td colSpan={2}>
                      Envío{factura.envio.zona && <span className={styles.muted}> · {factura.envio.zona}</span>}
                    </td>
                    <td className={styles.num}><Price value={factura.envio.monto} /></td>
                  </tr>
                )}
                {factura.dedicatoria && (
                  <tr>
                    <td colSpan={2}>
                      Dedicatoria escrita a mano
                      <div className={styles.quote}>“{factura.dedicatoria.mensaje}”</div>
                    </td>
                    <td className={styles.num}><Price value={factura.dedicatoria.monto} /></td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={2}>Total</th>
                  <td className={styles.num}><Price value={factura.total} /></td>
                </tr>
              </tfoot>
            </table>
          </article>
        )}
      </div>
      <div className={styles.foot}>
        <Button variant="secondary" onClick={onClose}>Cerrar</Button>
        <Button disabled={!factura} onClick={() => printElement(doc.current, `Factura ${factura?.folio ?? ""}`)}>Imprimir / PDF</Button>
      </div>
    </dialog>
  );
}
