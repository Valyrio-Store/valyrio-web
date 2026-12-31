import { Button } from "../ui/button";
import { Icon } from "../ui/icon";
import { formatPrice, formatUsdTotal } from "../../lib/format";
import { formatWindow } from "../../lib/custom-order";
import styles from "./checkout.module.css";

/** Confirmación del pedido. Con WhatsApp invita a enviar el pedido; con PayPal ya está pagado. */
export function OrderSuccess({ order, email }) {
  const byWhatsapp = Boolean(order.whatsappUrl);
  return (
    <div className="container">
      <div className={styles.success} role="status">
        <span className={styles.check}><Icon name="check" size={34} strokeWidth={2.5} /></span>
        <p className="eyebrow">Pedido {order.orderId}</p>
        <h1>{byWhatsapp ? "¡Pedido recibido!" : "¡Gracias por tu compra!"}</h1>
        {byWhatsapp ? (
          <p className="text-muted">
            Total <strong>{formatPrice(order.total)}</strong>. Envíanos el pedido por WhatsApp para coordinar el pago y la entrega:
            reservamos tus productos hasta que confirmemos el pago. También te enviamos el resumen a <strong>{email}</strong>.
          </p>
        ) : (
          <p className="text-muted">
            Te enviamos la confirmación a <strong>{email}</strong>. Pagaste <strong>{formatPrice(order.total)}</strong>
            {order.totalUsd != null && <> ({formatUsdTotal(order.totalUsd, order.tasaCambio)})</>}
            {order.saldo > 0 && <> y pagarás <strong>{formatPrice(order.saldo)}</strong> al recibir tu encargo</>}.
          </p>
        )}
        {order.tipo === "encargo" && order.entregaDesde && (
          <p className="text-muted">Tu encargo llega {formatWindow([new Date(order.entregaDesde), new Date(order.entregaHasta)])}. Puedes seguirlo en Mi cuenta.</p>
        )}
        <div className={styles.successCtas}>
          {byWhatsapp && (
            <Button href={order.whatsappUrl} target="_blank" rel="noreferrer noopener">Enviar pedido por WhatsApp</Button>
          )}
          <Button to="/account" variant={byWhatsapp ? "secondary" : undefined}>Ver mis pedidos</Button>
          <Button to="/shop" variant="secondary">Seguir comprando</Button>
        </div>
      </div>
    </div>
  );
}
