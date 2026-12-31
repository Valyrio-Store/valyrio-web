import { useState } from "react";
import { toast } from "sonner";
import { getInvoiceById } from "../../../api/invoice";
import { downloadInvoicePdf } from "../../lib/invoice-pdf";
import { Price } from "../ui/price";
import { Icon } from "../ui/icon";
import { Button } from "../ui/button";
import { formatDate, formatUsdTotal } from "../../lib/format";
import { whatsappLink } from "../../../config/app";
import { OrderTracker } from "./order-tracker";
import { OrderItems } from "./order-items";
import { STEPS, isClosed, orderStage } from "./order-stage";
import styles from "./account.module.css";

/** Un pedido: fecha y total, estado con su nota, seguimiento, productos y acción. */
export function OrderCard({ order: o, busy, onBuyAgain }) {
  const [downloading, setDownloading] = useState(false);
  const invoiceId = o.factura?.factura_pk ?? null;
  const stage = orderStage(o);
  const steps = STEPS;
  const units = o.ordenItem.reduce((s, i) => s + i.cantidad, 0);
  const downloadInvoice = async () => {
    setDownloading(true);
    try {
      await downloadInvoicePdf(await getInvoiceById(invoiceId));
    } catch {
      toast.error("No pudimos descargar la factura. Inténtalo de nuevo.");
    } finally {
      setDownloading(false);
    }
  };
  const delivered = o.status === "delivered";
  return (
    <li className={styles.order}>
      <div className={styles.orderHead}>
        <p className={styles.meta}>
          <span>{formatDate(o.createdAt)}</span>
          <span>Pedido {o.orderId}</span>
          <span>{units} {units === 1 ? "artículo" : "artículos"}</span>
                  </p>
        <Price value={o.total} className={styles.total} />
      </div>
      {o.totalUsd != null && <p className={styles.meta}>Pagado con PayPal: {formatUsdTotal(o.totalUsd, o.tasaCambio)}</p>}

      {delivered ? (
        <div className={styles.arrived}>
          <div className={styles.arrivedHead}>
            <span className={styles.arrivedCheck} aria-hidden="true">
              <Icon name="check" size={22} strokeWidth={2.4} />
            </span>
            <div>
              <h3 className={styles.arrivedTitle}>¡Tu pedido llegó!</h3>
              <p>{stage.note}</p>
            </div>
          </div>
          <OrderItems items={o.ordenItem} />
          <div className={styles.arrivedFoot}>
            <Button onClick={() => onBuyAgain(o)} disabled={busy}>
              {busy ? "Agregando…" : "Volver a comprar"}
            </Button>
            {invoiceId && (
              <Button variant="secondary" onClick={downloadInvoice} disabled={downloading}>
                {downloading ? "Descargando…" : "Descargar factura"}
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
      <div className={styles.status}>
        <h3 className={`${styles.stage} ${styles[stage.tone]}`}>{stage.label}</h3>
        <p>{stage.note}</p>
      </div>

      {stage.step >= 0 && <OrderTracker steps={steps} step={stage.step} />}

      <OrderItems items={o.ordenItem} />

      <div className={styles.actions}>
        {isClosed(stage) ? (
          <button type="button" className={styles.textBtn} onClick={() => onBuyAgain(o)} disabled={busy}>
            {busy ? "Agregando…" : "Volver a comprar"}
          </button>
        ) : (
          <a className={styles.textBtn} href={whatsappLink(`¡Hola! Quiero saber de mi pedido ${o.orderId}`)} target="_blank" rel="noreferrer noopener">
            Preguntar por WhatsApp
          </a>
        )}
        {invoiceId && o.status !== "delivered" && (
          <button type="button" className={styles.textBtn} onClick={downloadInvoice} disabled={downloading}>
            {downloading ? "Descargando…" : "Descargar factura"}
          </button>
        )}
        {o.status === "pending_payment" && o.paymentMethod === "whatsapp" && (
          <a className={styles.textBtn} href={whatsappLink(`¡Hola! Quiero pagar mi pedido ${o.orderId}`)} target="_blank" rel="noreferrer noopener">
            Pagar por WhatsApp
          </a>
        )}
      </div>
        </>
      )}
    </li>
  );
}
