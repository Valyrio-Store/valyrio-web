import { useId } from "react";
import { useCart } from "../../context/cart-context";
import { Price } from "../ui/price";
import styles from "./order-summary.module.css";

import { totalsFor } from "../../lib/cart";
import { USE_MOCK } from "../../../config/app";
import { personalizacionLabel } from "../../lib/custom-order";

const PAYMENTS = USE_MOCK ? ["Tarjeta", "PayPal", "Transferencia", "Contra entrega"] : ["WhatsApp", ...(import.meta.env.VITE_PAYPAL_CLIENT_ID ? ["PayPal"] : [])];

export function OrderSummary({ items, total, children, showItems = false, title = "Resumen del pedido", split }) {
  const { extras } = useCart();
  const { shipping, grand } = totalsFor(total);
  const titleId = useId();
  return (
    <aside className={styles.box} aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {showItems && (
        <ul role="list" className={styles.items}>
          {items.map((i) => (
            <li key={i.carritoItem_Id}>
              <span className={styles.thumb}>
                <img src={i.path} alt="" width="56" height="70" loading="lazy" />
                <span className={styles.qty} aria-label={`Cantidad ${i.cantidad}`}>{i.cantidad}</span>
              </span>
              <span className={styles.name}>
                {i.nombre}
                <small>{[i.talla, personalizacionLabel(i.personalizacion), i.encargo && "Por encargo"].filter(Boolean).join(" · ")}</small>
              </span>
              <Price value={i.precio * i.cantidad} />
            </li>
          ))}
        </ul>
      )}

      <dl className={styles.rows}>
        <div><dt>Subtotal</dt><dd><Price value={total} /></dd></div>
        <div><dt>Envío</dt><dd>{shipping === 0 ? <span className={styles.free}>{USE_MOCK ? "Gratis" : "A coordinar"}</span> : <Price value={shipping} />}</dd></div>
        {extras.gift && (
          <div><dt>Empaque de regalo</dt><dd className={styles.free}>Gratis</dd></div>
        )}
        <div className={styles.total}><dt>Total</dt><dd><Price value={grand} /></dd></div>
        {split?.saldo > 0 && (
          <>
            <div><dt>Pagas hoy (anticipo)</dt><dd><Price value={split.hoy} /></dd></div>
            <div><dt>Al recibir tu encargo</dt><dd><Price value={split.saldo} /></dd></div>
          </>
        )}
      </dl>
      {children}

      <p className={styles.trust}>Pago seguro. Cambios dentro de 7 días.</p>
      <ul role="list" className={styles.pay} aria-label="Métodos de pago">
        {PAYMENTS.map((p) => <li key={p}>{p}</li>)}
      </ul>
    </aside>
  );
}
