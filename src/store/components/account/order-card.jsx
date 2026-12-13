import { Price } from "../ui/price";
import { formatDate } from "../../lib/format";
import { whatsappLink } from "../../../config/app";
import { OrderTracker } from "./order-tracker";
import { OrderItems } from "./order-items";
import { STEPS, isClosed, orderStage } from "./order-stage";
import styles from "./account.module.css";

/** Un pedido: fecha y total, estado con su nota, seguimiento, productos y acción. */
export function OrderCard({ order: o, busy, onBuyAgain }) {
  const stage = orderStage(o);
  const steps = STEPS;
  const units = o.ordenItem.reduce((s, i) => s + i.cantidad, 0);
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
        {o.status === "pending_payment" && o.paymentMethod === "whatsapp" && (
          <a className={styles.textBtn} href={whatsappLink(`¡Hola! Quiero pagar mi pedido ${o.orderId}`)} target="_blank" rel="noreferrer noopener">
            Pagar por WhatsApp
          </a>
        )}
      </div>
    </li>
  );
}
