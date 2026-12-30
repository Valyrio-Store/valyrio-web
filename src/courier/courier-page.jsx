import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AuthContext } from "../auth/auth-context";
import { getMyDeliveries, updateOrderStatus } from "../api/orders";
import { useAsync } from "../store/hooks/use-async";
import { useDocumentTitle } from "../store/hooks/use-document-title";
import { Button } from "../store/components/ui/button";
import { ConfirmDialog } from "../store/components/ui/confirm-dialog";
import { EmptyState } from "../store/components/ui/empty-state";
import { Price } from "../store/components/ui/price";
import { formatDate } from "../store/lib/format";
import styles from "./courier.module.css";

const TABS = [
  { id: "pending", label: "Por entregar" },
  { id: "delivered", label: "Entregadas" },
];

const digits = (t) => String(t ?? "").replace(/\D/g, "");

/** Vista del motorizado: sus pedidos asignados, con dirección, teléfono y los dos pasos que puede hacer. */
export default function CourierPage() {
  useDocumentTitle("Mis entregas");
  const navigate = useNavigate();
  const { logoutUser } = useContext(AuthContext);
  const [tab, setTab] = useState("pending");
  const [busy, setBusy] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const deliveries = useAsync(() => getMyDeliveries(tab === "delivered" ? "delivered" : undefined), [tab]);
  const list = deliveries.data ?? [];

  const move = async (order, status) => {
    setBusy(order.orden_pk);
    try {
      await updateOrderStatus(order.orden_pk, status);
      toast.success(status === "delivered" ? "Pedido entregado" : "Pedido en camino");
      await deliveries.reload();
    } catch (e) {
      toast.error(e.message || "No se pudo actualizar el pedido");
    } finally {
      setBusy(null);
      setConfirming(null);
    }
  };

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.head}>
        <div>
          <p className="eyebrow">Motorizado</p>
          <h1>Mis entregas</h1>
        </div>
        <Button variant="ghost" onClick={() => { logoutUser(); navigate("/login"); }}>Cerrar sesión</Button>
      </header>

      <div role="tablist" className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {deliveries.loading ? (
        <p role="status">Cargando…</p>
      ) : deliveries.error ? (
        <p role="alert">{deliveries.error.message}</p>
      ) : list.length === 0 ? (
        <EmptyState icon="package" title={tab === "pending" ? "No tienes entregas pendientes" : "Aún no has entregado pedidos"} />
      ) : (
        <ul role="list" className={styles.list}>
          {list.map((o) => (
            <li key={o.orden_pk} className={styles.card}>
              <div className={styles.row}>
                <strong>{o.orderId}</strong>
                <span className={styles.tag}>{o.status === "out_for_delivery" ? "En camino" : o.status === "delivered" ? "Entregado" : "Por salir"}</span>
              </div>
              <p className={styles.muted}>{formatDate(o.createdAt)} · {o.customer?.name}</p>
              <p><b>Dirección:</b> {o.delivery.address || "—"}</p>
              {o.delivery.notes && <p><b>Nota:</b> {o.delivery.notes}</p>}
              {o.delivery.phone && (
                <p className={styles.contact}>
                  <a href={`tel:${o.delivery.phone}`}>Llamar {o.delivery.phone}</a>
                  <a href={`https://wa.me/${digits(o.delivery.phone).replace(/^(?!505)/, "505")}`} target="_blank" rel="noreferrer noopener">WhatsApp</a>
                </p>
              )}
              <ul role="list" className={styles.items}>
                {o.ordenItem.map((it) => (
                  <li key={it.orden_item_pk}>
                    {it.cantidad} × {it.producto.nombre}{it.talla ? ` (${it.talla.nombre})` : ""}
                  </li>
                ))}
              </ul>
              <div className={styles.row}>
                <span className={styles.muted}>
                  {o.paymentMethod === "whatsapp" && o.status !== "delivered" ? "Cobrar al entregar si no está pagado: " : "Total: "}
                  <Price value={o.total} />
                </span>
                <span className={styles.actions}>
                  {o.nextStatuses.includes("out_for_delivery") && (
                    <Button size="sm" variant="secondary" loading={busy === o.orden_pk} onClick={() => move(o, "out_for_delivery")}>Salir a entregar</Button>
                  )}
                  {o.nextStatuses.includes("delivered") && (
                    <Button size="sm" onClick={() => setConfirming(o)}>Marcar entregado</Button>
                  )}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(confirming)}
        title="¿Marcar como entregado?"
        confirmLabel="Sí, entregado"
        busy={busy !== null && busy === confirming?.orden_pk}
        onClose={() => setConfirming(null)}
        onConfirm={() => move(confirming, "delivered")}
      >
        {confirming && `Confirma que entregaste el pedido ${confirming.orderId} a ${confirming.customer?.name ?? "el cliente"}. El cliente recibirá el aviso de entrega.`}
      </ConfirmDialog>
    </div>
  );
}
