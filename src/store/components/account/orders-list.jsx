import { Button } from "../ui/button";
import { EmptyState } from "../ui/empty-state";
import { OrdersSkeleton } from "./orders-skeleton";
import { OrderCard } from "./order-card";
import { useBuyAgain } from "./use-buy-again";
import styles from "./account.module.css";

/** Pestaña "Pedidos": skeleton, estado vacío o la lista de pedidos. */
export function OrdersList({ loading, error, onRetry, list }) {
  const { busy, buyAgain } = useBuyAgain();
  if (loading) return <OrdersSkeleton />;
  if (error) {
    return (
      <EmptyState icon="package" title="No pudimos cargar tus pedidos" action={<Button onClick={onRetry}>Reintentar</Button>}>
        {error.message}
      </EmptyState>
    );
  }
  if (list.length === 0) {
    return <EmptyState icon="package" title="Aún no tienes pedidos" action={<Button to="/shop">Ir a la tienda</Button>} />;
  }
  return (
    <ul role="list" className={styles.orders}>
      {list.map((o) => (
        <OrderCard key={o.orden_pk} order={o} busy={busy === o.orden_pk} onBuyAgain={buyAgain} />
      ))}
    </ul>
  );
}
