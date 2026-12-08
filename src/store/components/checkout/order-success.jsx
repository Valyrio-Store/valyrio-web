import { Button } from "../ui/button";
import { Icon } from "../ui/icon";
import { formatPrice } from "../../lib/format";
import { formatWindow } from "../../lib/custom-order";
import styles from "./checkout.module.css";

/** Confirmación del pedido: número, lo pagado hoy, el saldo y cuándo llega el encargo. */
export function OrderSuccess({ order, email }) {
  return (
    <div className="container">
      <div className={styles.success} role="status">
        <span className={styles.check}><Icon name="check" size={34} strokeWidth={2.5} /></span>
        <p className="eyebrow">Pedido #{order.orderId}</p>
        <h1>¡Gracias por tu compra!</h1>
        <p className="text-muted">
          Te enviamos la confirmación a <strong>{email}</strong>. Pagaste <strong>{formatPrice(order.hoy)}</strong>
          {order.saldo > 0 && <> y pagarás <strong>{formatPrice(order.saldo)}</strong> al recibir tu encargo</>}.
        </p>
        {order.tipo === "encargo" && (
          <p className="text-muted">Tu encargo llega {formatWindow([new Date(order.entregaDesde), new Date(order.entregaHasta)])}. Puedes seguirlo en Mi cuenta.</p>
        )}
        <div className={styles.successCtas}>
          <Button to="/account">Ver mis pedidos</Button>
          <Button to="/shop" variant="secondary">Seguir comprando</Button>
        </div>
      </div>
    </div>
  );
}
