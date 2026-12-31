import { useCallback, useEffect, useState } from "react";
import { Dialog } from "@mui/material";
import { toast } from "sonner";
import { timelineNote } from "../lib/timeline-note";
import { assignCourier, getOrderDetail, updateOrderStatus } from "../../api/orders";
import { getUsers } from "../../api/users";
import { OrderStatus } from "./ui";
import { fmtDate, money } from "../lib/format";
import { formatUsdTotal } from "../../store/lib/format";
import { ORDER_FLOW, PAYMENT_METHOD, statusOf } from "../lib/orders";
import "../styles/order-dialog.css";

/** Acción que mueve el pedido a cada estado, con el texto del botón. */
const ACTION_LABEL = {
  confirmed: "Confirmar pago",
  preparing: "Empezar a preparar",
  out_for_delivery: "Enviar (en camino)",
  delivered: "Marcar entregado",
  cancelled: "Cancelar pedido",
};

/** Barra de progreso del pedido; uno cancelado se avisa aparte porque ya no avanza. */
function Progress({ status }) {
  if (status === "cancelled") {
    return (
      <p className="od-cancelled" role="status">
        Pedido cancelado
      </p>
    );
  }
  const current = ORDER_FLOW.indexOf(status);
  return (
    <ol className="od-steps" aria-label="Avance del pedido">
      {ORDER_FLOW.map((id, i) => (
        <li key={id} className="od-step" data-done={i < current ? "" : undefined} data-current={i === current ? "" : undefined} aria-current={i === current ? "step" : undefined}>
          <b aria-hidden="true">{i < current ? "✓" : i + 1}</b>
          <span>{statusOf(id).label}</span>
        </li>
      ))}
    </ol>
  );
}

/** Detalle de un pedido: avance, productos, cliente y entrega, motorizado, historial y cambio de estado. */
export default function OrderManageDialog({ orderId, open, onClose, onChanged }) {
  const [order, setOrder] = useState(null);
  const [couriers, setCouriers] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => getOrderDetail(orderId).then(setOrder).catch((e) => toast.error(e.message)), [orderId]);

  useEffect(() => {
    if (!open || !orderId) return;
    setOrder(null);
    load();
    getUsers({ role: "courier", status: "active" })
      .then((r) => setCouriers(r.usuarios ?? []))
      .catch(() => setCouriers([]));
  }, [open, orderId, load]);

  const run = async (fn, okMessage) => {
    setBusy(true);
    try {
      setOrder(await fn());
      toast.success(okMessage);
      onChanged?.();
    } catch (e) {
      toast.error(e.message || "No se pudo completar la acción");
    } finally {
      setBusy(false);
    }
  };

  const change = (status) => run(() => updateOrderStatus(order.orden_pk, status), `Pedido ${statusOf(status).label.toLowerCase()}`);
  const setCourier = (e) =>
    run(() => assignCourier(order.orden_pk, e.target.value ? Number(e.target.value) : null), e.target.value ? "Motorizado asignado" : "Motorizado quitado");

  const editable = order && !["delivered", "cancelled"].includes(order.status);

  return (
    <Dialog open={open} onClose={onClose} maxWidth={false} scroll="paper" aria-label="Detalle del pedido" PaperProps={{ className: "adm-portal od-paper" }}>
      {!order ? (
        <div className="od-body" aria-busy="true">
          <span className="adm-skel" style={{ blockSize: 48 }} />
          <span className="adm-skel" style={{ blockSize: 260 }} />
        </div>
      ) : (
        <>
          <header className="od-head">
            <div>
              <h2 className="mono">{order.orderId}</h2>
              <div className="muted">
                {fmtDate(order.createdAt, "DD MMM YYYY, HH:mm")} · {PAYMENT_METHOD[order.paymentMethod] ?? order.paymentMethod}
              </div>
            </div>
            <OrderStatus estado={order.status} />
          </header>

          <div className="od-progress">
            <Progress status={order.status} />
          </div>

          {order.refundPending && (
            <p className="adm-empty od-alert" role="alert">
              Pedido cancelado con pago de PayPal: falta hacer el reembolso desde PayPal.
            </p>
          )}

          <div className="od-body">
            <div className="od-col">
              <section className="adm-panel od-card" aria-label="Productos">
                <h3 className="od-label">Productos</h3>
                <ul className="od-lines">
                  {order.ordenItem.map((it) => (
                    <li key={it.orden_item_pk}>
                      <span>
                        {it.cantidad} × {it.producto.nombre}
                        {it.talla && <span className="muted"> ({it.talla.nombre})</span>}
                      </span>
                      <span className="num">{money(it.subtotal_usd)}</span>
                    </li>
                  ))}
                  {order.shipping?.amountNio > 0 && (
                    <li>
                      <span>
                        Envío{order.shipping.zone && <span className="muted"> ({order.shipping.zone})</span>}
                      </span>
                      <span className="num">{money(order.shipping.amountNio)}</span>
                    </li>
                  )}
                  {order.dedicatoria && (
                    <li>
                      <span>Dedicatoria</span>
                      <span className="num">{money(order.dedicatoria.amountNio)}</span>
                    </li>
                  )}
                  <li className="od-total">
                    <b>Total</b>
                    <b className="num">{money(order.total)}</b>
                  </li>
                  {order.totalUsd != null && (
                    <li>
                      <span className="muted">Cobrado en PayPal</span>
                      <span className="num muted">{formatUsdTotal(order.totalUsd, order.tasaCambio)}</span>
                    </li>
                  )}
                </ul>
              </section>

              {order.dedicatoria && (
                <section className="od-gift" role="note" aria-label="Dedicatoria">
                  <div className="adm-row" style={{ justifyContent: "space-between" }}>
                    <b>🎁 Dedicatoria para escribir a mano</b>
                    <button
                      type="button"
                      className="adm-btn adm-btn--sm"
                      onClick={() => navigator.clipboard?.writeText(order.dedicatoria.message).then(() => toast.success("Dedicatoria copiada"))}
                    >
                      Copiar
                    </button>
                  </div>
                  <p>{order.dedicatoria.message}</p>
                </section>
              )}

              <section className="adm-panel od-card" aria-label="Historial">
                <h3 className="od-label">Historial</h3>
                <ol className="od-timeline">
                  {order.timeline.map((t, i) => (
                    <li key={i}>
                      <b>{statusOf(t.status).label}</b> <span className="muted">· {fmtDate(t.createdAt, "DD MMM, HH:mm")}{t.actor && <> · {t.actor}</>}</span>
                      {t.note && <div className="muted">{timelineNote(t.note)}</div>}
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <div className="od-col">
              <section className="adm-panel od-card" aria-label="Cliente y entrega">
                <h3 className="od-label">Cliente</h3>
                <b>{order.customer?.name}</b>
                <div className="muted od-wrap">{order.customer?.email}</div>
                <h3 className="od-label" style={{ marginBlockStart: "0.9rem" }}>Entrega</h3>
                <b className="od-wrap">{order.delivery.address || "—"}</b>
                {order.delivery.phone && <div className="muted">📞 {order.delivery.phone}</div>}
                {order.delivery.notes && <div className="muted od-wrap">Nota: {order.delivery.notes}</div>}
              </section>

              <section className="adm-panel od-card" aria-label="Motorizado">
                <label className="od-label" htmlFor="od-courier">Motorizado</label>
                <select id="od-courier" className="adm-input" value={order.courier?.id ?? ""} onChange={setCourier} disabled={busy || !editable}>
                  <option value="">Sin asignar</option>
                  {order.courier && !couriers.some((c) => c.usuario_fk === order.courier.id) && <option value={order.courier.id}>{order.courier.name}</option>}
                  {couriers.map((c) => (
                    <option key={c.usuario_fk} value={c.usuario_fk}>
                      {`${c.nombres} ${c.apellidos}`.trim() || c.correo}
                    </option>
                  ))}
                </select>
              </section>
            </div>
          </div>

          <footer className="od-foot">
            <span className="od-spacer" />
            {[...order.nextStatuses].sort((x) => (x === "cancelled" ? -1 : 1)).map((s) => (
              <button key={s} type="button" disabled={busy} className={`adm-btn${s === "cancelled" ? " adm-btn--danger" : " adm-btn--primary"}`} onClick={() => change(s)}>
                {ACTION_LABEL[s] ?? statusOf(s).label}
              </button>
            ))}
            <button type="button" className="adm-btn" onClick={onClose}>
              Cerrar
            </button>
          </footer>
        </>
      )}
    </Dialog>
  );
}
