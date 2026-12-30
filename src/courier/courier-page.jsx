import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { getMyDeliveries, updateOrderStatus } from "../api/orders";
import { useAsync } from "../store/hooks/use-async";
import { useDocumentTitle } from "../store/hooks/use-document-title";
import { Button } from "../store/components/ui/button";
import { ConfirmDialog } from "../store/components/ui/confirm-dialog";
import { EmptyState } from "../store/components/ui/empty-state";
import { Icon } from "../store/components/ui/icon";
import { Skeleton } from "../store/components/ui/skeleton";
import { Price } from "../store/components/ui/price";
import { formatDate } from "../store/lib/format";
import styles from "./courier.module.css";

const TABS = [
  { id: "pending", label: "Por entregar" },
  { id: "delivered", label: "Entregadas" },
];

const digits = (t) => String(t ?? "").replace(/\D/g, "");
/** Google Maps abre la app en el celular. La dirección es texto libre del cliente, así que puede no ubicarse exacta. */
const mapsUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${address}, Nicaragua`)}`;
const deliveredAt = (o) => o.timeline?.findLast?.((t) => t.status === "delivered")?.createdAt;
const STATUS_LABEL = { out_for_delivery: "En camino", delivered: "Entregado" };

/** Vista del motorizado: sus números, y por cada pedido dirección, contacto, mapa y los pasos que puede hacer. */
export default function CourierPage() {
  useDocumentTitle("Mis entregas");
  const [tab, setTab] = useState("pending");
  const [busy, setBusy] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const pending = useAsync(() => getMyDeliveries(), []);
  const done = useAsync(() => getMyDeliveries("delivered"), []);
  const current = tab === "pending" ? pending : done;
  const list = current.data ?? [];

  const stats = useMemo(() => {
    const dates = (done.data ?? []).map(deliveredAt).filter(Boolean).map((d) => new Date(d));
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
    return {
      pending: pending.data?.length,
      today: dates.filter((d) => d >= startOfDay).length,
      week: dates.filter((d) => d.getTime() >= weekAgo).length,
    };
  }, [pending.data, done.data]);

  const move = async (order, status) => {
    setBusy(order.orden_pk);
    try {
      await updateOrderStatus(order.orden_pk, status);
      toast.success(status === "delivered" ? "Pedido entregado" : "Pedido en camino");
      await Promise.all([pending.reload(), done.reload()]);
    } catch (e) {
      toast.error(e.message || "No se pudo actualizar el pedido");
    } finally {
      setBusy(null);
      setConfirming(null);
    }
  };

  const kpi = (value, label) => (
    <div className={styles.kpi}>
      <b>{value ?? "–"}</b>
      <span>{label}</span>
    </div>
  );

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.head}>
        <div>
          <p className="eyebrow">Motorizado</p>
          <h1>Mis entregas</h1>
        </div>
        <Link to="/account" className={styles.profileLink}>Mi perfil</Link>
      </header>

      <div className={styles.kpis} aria-label="Resumen">
        {kpi(stats.pending, "Por entregar")}
        {kpi(done.data ? stats.today : undefined, "Entregadas hoy")}
        {kpi(done.data ? stats.week : undefined, "Últimos 7 días")}
      </div>

      <div role="tablist" className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {current.loading ? (
        <ul role="list" className={styles.list} aria-busy="true" aria-label="Cargando entregas">
          {[0, 1].map((i) => (
            <li key={i} className={styles.card}>
              <div className={styles.row}>
                <Skeleton width={120} height={18} />
                <Skeleton width={76} height={22} radius="var(--radius-pill)" />
              </div>
              <Skeleton width="60%" height={14} />
              <Skeleton width="90%" height={16} />
              <div className={styles.contact}>
                <Skeleton height={44} radius="var(--radius)" />
                <Skeleton height={44} radius="var(--radius)" />
                <Skeleton height={44} radius="var(--radius)" />
              </div>
              <Skeleton width="100%" height={48} radius="var(--radius-pill)" />
            </li>
          ))}
        </ul>
      ) : current.error ? (
        <p role="alert">{current.error.message}</p>
      ) : list.length === 0 ? (
        <EmptyState icon="package" title={tab === "pending" ? "No tienes entregas pendientes" : "Aún no has entregado pedidos"} />
      ) : (
        <ul role="list" className={styles.list}>
          {list.map((o) => {
            const address = o.delivery.address;
            const phone = o.delivery.phone;
            return (
              <li key={o.orden_pk} className={styles.card}>
                <div className={styles.row}>
                  <strong>{o.orderId}</strong>
                  <span className={styles.tag} data-done={o.status === "delivered" || undefined}>{STATUS_LABEL[o.status] ?? "Por salir"}</span>
                </div>
                <p className={styles.muted}>{formatDate(o.createdAt)} · {o.customer?.name}</p>

                <p className={styles.address}>
                  <Icon name="pin" size={18} />
                  <span>{address || "Sin dirección"}</span>
                </p>
                {o.delivery.notes && <p className={styles.note}><b>Nota:</b> {o.delivery.notes}</p>}

                {o.status !== "delivered" && (
                  <div className={styles.contact}>
                    {phone && <a href={`tel:${phone}`}>Llamar</a>}
                    {phone && (
                      <a className={styles.wa} href={`https://wa.me/${digits(phone).replace(/^(?!505)/, "505")}`} target="_blank" rel="noreferrer noopener">
                        WhatsApp
                      </a>
                    )}
                    {address && (
                      <a href={mapsUrl(address)} target="_blank" rel="noreferrer noopener">
                        Mapa
                      </a>
                    )}
                  </div>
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
                    {o.paymentMethod === "whatsapp" && o.status !== "delivered" ? "Cobrar al entregar" : "Total"}
                  </span>
                  <strong className={styles.amount}><Price value={o.total} /></strong>
                </div>

                {o.nextStatuses.includes("out_for_delivery") && (
                  <Button variant="secondary" full loading={busy === o.orden_pk} onClick={() => move(o, "out_for_delivery")}>Salir a entregar</Button>
                )}
                {o.nextStatuses.includes("delivered") && (
                  <Button full onClick={() => setConfirming(o)}>Marcar entregado</Button>
                )}
              </li>
            );
          })}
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
