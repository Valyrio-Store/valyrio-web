import { useId } from "react";
import { useCart } from "../../context/cart-context";
import { Price } from "../ui/price";
import styles from "./order-summary.module.css";

import { totalsFor } from "../../lib/cart";
import { USE_MOCK } from "../../../config/app";
import { personalizacionLabel } from "../../lib/custom-order";
import { dedicationCost, useDedicationFee } from "../../lib/use-dedication-fee";
import { useExchangeRate, usePaypalEnabled } from "../../lib/use-paypal-enabled";
import { paypalTotalUsd } from "../../lib/paypal-total";
import { formatUsdTotal } from "../../lib/format";


export function OrderSummary({ items, total, children, showItems = false, shipping = 0, quoting = false, zoneName, title = "Resumen del pedido", split, payingWithPaypal = false }) {
  const { extras } = useCart();
  const paypalEnabled = usePaypalEnabled();
  const PAYMENTS = USE_MOCK ? ["Tarjeta", "PayPal", "Transferencia", "Contra entrega"] : ["WhatsApp", ...(paypalEnabled ? ["PayPal"] : [])];
  const fee = useDedicationFee();
  const dedication = dedicationCost(extras, fee);
  const { grand } = totalsFor(total, shipping, dedication);
  const rate = useExchangeRate();
  const totalUsd = payingWithPaypal && rate ? paypalTotalUsd({ items, shipping, dedication, rate }) : null;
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
        <div><dt>Envío{zoneName && <small> · {zoneName}</small>}</dt><dd>{shipping > 0 ? <Price value={shipping} /> : <span className={styles.free}>{quoting ? "Calculando…" : "Según tu zona"}</span>}</dd></div>
        {dedication > 0 && (
          <div><dt>Dedicatoria</dt><dd><Price value={dedication} /></dd></div>
        )}
        <div className={styles.total}><dt>Total</dt><dd><Price value={grand} /></dd></div>
        {totalUsd != null && (
          <div className={styles.usd}>
            <dt>Se cobra en PayPal{!zoneName && " · sin envío aún"}</dt>
            <dd>
              {formatUsdTotal(totalUsd)}
              <small>Tasa C$ {rate} por US$ 1</small>
            </dd>
          </div>
        )}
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
