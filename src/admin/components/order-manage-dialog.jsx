import { useCallback, useEffect, useState } from "react";
import { Dialog, DialogActions, DialogContent } from "@mui/material";
import { toast } from "sonner";
import { assignCourier, getOrderDetail, updateOrderStatus } from "../../api/orders";
import { getUsers } from "../../api/users";
import { OrderStatus } from "./ui";
import { fmtDate, money } from "../lib/format";
import { PAYMENT_METHOD, statusOf } from "../lib/orders";

/** Acción que mueve el pedido a cada estado, con el texto del botón. */
const ACTION_LABEL = {
  confirmed: "Confirmar pago",
  preparing: "Empezar a preparar",
  out_for_delivery: "Enviar (en camino)",
  delivered: "Marcar entregado",
  cancelled: "Cancelar pedido",
};

/** Detalle de un pedido: cliente, entrega, productos, historial, cambio de estado y motorizado asignado. */
export default function OrderManageDialog({ orderId, open, onClose, onChanged }) {
  const [order, setOrder] = useState(null);
  const [couriers, setCouriers] = useState([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => getOrderDetail(orderId).then(setOrder).catch((e) => toast.error(e.message)), [orderId]);

  useEffect(() => {
    if (!open || !orderId) return;
    setOrder(null);
    setNote("");
    load();
    getUsers({ role: "courier", status: "active" })
      .then((r) => setCouriers(r.usuarios ?? []))
      .catch(() => setCouriers([]));
  }, [open, orderId, load]);

  const run = async (fn, okMessage) => {
    setBusy(true);
    try {
      setOrder(await fn());
      setNote("");
      toast.success(okMessage);
      onChanged?.();
    } catch (e) {
      toast.error(e.message || "No se pudo completar la acción");
    } finally {
      setBusy(false);
    }
  };

  const change = (status) => run(() => updateOrderStatus(order.orden_pk, status, note.trim() || undefined), `Pedido ${statusOf(status).label.toLowerCase()}`);
  const setCourier = (e) =>
    run(() => assignCourier(order.orden_pk, e.target.value ? Number(e.target.value) : null), e.target.value ? "Motorizado asignado" : "Motorizado quitado");

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth scroll="paper" aria-label="Detalle del pedido">
      <DialogContent className="adm-portal" sx={{ p: { xs: 2.5, sm: 3 } }}>
        {!order ? (
          <span className="adm-skel" style={{ blockSize: 220 }} />
        ) : (
          <div style={{ display: "grid", gap: "1.25rem" }}>
            <header className="adm-row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <h2 className="mono">{order.orderId}</h2>
                <div className="muted">
                  {fmtDate(order.createdAt, "DD MMM YYYY, HH:mm")} · {PAYMENT_METHOD[order.paymentMethod] ?? order.paymentMethod}
                </div>
              </div>
              <OrderStatus estado={order.status} />
            </header>

            {order.refundPending && (
              <p className="adm-empty" role="alert">
                Pedido cancelado con pago de PayPal: falta hacer el reembolso desde PayPal.
              </p>
            )}

            <dl style={{ display: "grid", gap: "0.5rem" }}>
              <div>
                <dt className="muted">Cliente</dt>
                <dd>
                  <b>{order.customer?.name}</b> · {order.customer?.email}
                </dd>
              </div>
              <div>
                <dt className="muted">Entrega</dt>
                <dd>
                  {order.delivery.address || "—"}
                  {order.delivery.phone && <> · {order.delivery.phone}</>}
                  {order.delivery.notes && <div className="muted">Nota: {order.delivery.notes}</div>}
                </dd>
              </div>
            </dl>

            {order.dedicatoria && (
              <div className="adm-panel" style={{ padding: "0.75rem", display: "grid", gap: "0.4rem" }} role="note">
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
                <p style={{ margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{order.dedicatoria.message}</p>
              </div>
            )}

            <ul className="adm-list adm-panel">
              {order.ordenItem.map((it) => (
                <li key={it.orden_item_pk} className="adm-row" style={{ padding: "0.5rem 0.75rem", justifyContent: "space-between" }}>
                  <span>
                    {it.cantidad} × {it.producto.nombre}
                    {it.talla && <span className="muted"> ({it.talla.nombre})</span>}
                  </span>
                  <span className="num">{money(it.subtotal_usd)}</span>
                </li>
              ))}
              {order.shipping?.amountNio > 0 && (
                <li className="adm-row" style={{ padding: "0.5rem 0.75rem", justifyContent: "space-between" }}>
                  <span>Envío{order.shipping.zone && <span className="muted"> ({order.shipping.zone})</span>}</span>
                  <span className="num">{money(order.shipping.amountNio)}</span>
                </li>
              )}
              {order.dedicatoria && (
                <li className="adm-row" style={{ padding: "0.5rem 0.75rem", justifyContent: "space-between" }}>
                  <span>Dedicatoria</span>
                  <span className="num">{money(order.dedicatoria.amountNio)}</span>
                </li>
              )}
              <li className="adm-row" style={{ padding: "0.5rem 0.75rem", justifyContent: "space-between" }}>
                <b>Total</b>
                <b className="num">{money(order.total)}</b>
              </li>
            </ul>

            <label className="adm-field">
              Motorizado
              <select className="adm-input" value={order.courier?.id ?? ""} onChange={setCourier} disabled={busy || ["delivered", "cancelled"].includes(order.status)}>
                <option value="">Sin asignar</option>
                {order.courier && !couriers.some((c) => c.usuario_fk === order.courier.id) && <option value={order.courier.id}>{order.courier.name}</option>}
                {couriers.map((c) => (
                  <option key={c.usuario_fk} value={c.usuario_fk}>
                    {`${c.nombres} ${c.apellidos}`.trim() || c.correo}
                  </option>
                ))}
              </select>
            </label>

            <section aria-label="Historial">
              <h3>Historial</h3>
              <ol className="adm-list" style={{ display: "grid", gap: "0.25rem" }}>
                {order.timeline.map((t, i) => (
                  <li key={i} className="adm-cell-sub">
                    <b>{statusOf(t.status).label}</b> · {fmtDate(t.createdAt, "DD MMM, HH:mm")}
                    {t.actor && <> · {t.actor}</>}
                    {t.note && <> — {t.note}</>}
                  </li>
                ))}
              </ol>
            </section>

            {order.nextStatuses.length > 0 && (
              <section aria-label="Cambiar estado" style={{ display: "grid", gap: "0.5rem" }}>
                <label className="adm-field">
                  Nota (opcional, la ve el cliente en el historial)
                  <input className="adm-input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} />
                </label>
                <div className="adm-row" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
                  {order.nextStatuses.map((s) => (
                    <button key={s} type="button" disabled={busy} className={`adm-btn${s === "cancelled" ? "" : " adm-btn--primary"}`} onClick={() => change(s)}>
                      {ACTION_LABEL[s] ?? statusOf(s).label}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </DialogContent>
      <DialogActions className="adm-portal" sx={{ px: 3, pb: 2.5 }}>
        <button type="button" className="adm-btn" onClick={onClose}>
          Cerrar
        </button>
      </DialogActions>
    </Dialog>
  );
}
