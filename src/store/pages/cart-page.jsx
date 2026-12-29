import { useCart } from "../context/cart-context";
import { useDocumentTitle } from "../hooks/use-document-title";
import { Button } from "../components/ui/button";
import { EmptyState } from "../components/ui/empty-state";
import { Icon } from "../components/ui/icon";
import { Price } from "../components/ui/price";
import { Skeleton } from "../components/ui/skeleton";
import { CartLine } from "../components/product/cart-line";
import { CartUpsell } from "../components/product/cart-upsell";
import { GiftOptions } from "../components/product/gift-options";
import { OrderSummary } from "../components/product/order-summary";
import { totalsFor } from "../lib/cart";
import { dedicationCost, useDedicationFee } from "../lib/use-dedication-fee";
import styles from "./cart-page.module.css";

function CartSkeleton() {
  return (
    <div className={styles.layout} aria-busy="true" aria-label="Cargando carrito">
      <div className={styles.main}>
        <Skeleton height={64} radius="var(--radius)" />
        <ul role="list" className={styles.list}>
          {[0, 1].map((i) => (
            <li key={i} className={styles.skLine}>
              <Skeleton height="auto" radius="var(--radius-sm)" style={{ aspectRatio: "4 / 5" }} />
              <div className={styles.skText}>
                <Skeleton width="60%" height={18} />
                <Skeleton width="30%" height={12} />
                <Skeleton width={120} height={36} radius="var(--radius-pill)" style={{ marginTop: "auto" }} />
              </div>
            </li>
          ))}
        </ul>
        <Skeleton height={72} radius="var(--radius)" />
      </div>
      <div className={styles.skSummary}>
        <Skeleton width="50%" height={22} />
        <Skeleton height={14} />
        <Skeleton height={14} />
        <Skeleton height={22} width="70%" />
        <Skeleton height={52} radius="var(--radius-pill)" />
      </div>
    </div>
  );
}

export default function CartPage() {
  useDocumentTitle("Carrito");
  const { items, total, count, loading, extras } = useCart();
  const fee = useDedicationFee();
  const { grand } = totalsFor(total, 0, dedicationCost(extras, fee));

  return (
    <div className="container">
      <header className={styles.head}>
        <h1>Tu carrito</h1>
        {loading ? <Skeleton width={90} height={16} /> : <p className="text-muted">{count} {count === 1 ? "artículo" : "artículos"}</p>}
      </header>

      {loading ? (
        <CartSkeleton />
      ) : items.length === 0 ? (
        <>
          <EmptyState title="Tu carrito está vacío" action={<Button to="/shop">Explorar la tienda</Button>}>
            Cuando agregues productos, aparecerán aquí.
          </EmptyState>
          <div className={styles.emptyUpsell}>
            <CartUpsell title="Lo más pedido" layout="row" limit={4} />
          </div>
        </>
      ) : (
        <div className={styles.layout}>
          <div className={styles.main}>
            <section aria-label="Productos en el carrito">
              <ul role="list" className={styles.list}>
                {items.map((item) => (
                  <CartLine key={item.carritoItem_Id} item={item} size="lg" />
                ))}
              </ul>
            </section>
            <GiftOptions />
            <CartUpsell layout="row" limit={4} />
            <Button to="/shop" variant="ghost" className={styles.back}>
              <Icon name="arrowLeft" size={18} /> Seguir comprando
            </Button>
          </div>

          <OrderSummary items={items} total={total}>
            <Button to="/checkout" size="lg" full>
              Finalizar compra <Icon name="arrowRight" size={18} />
            </Button>
          </OrderSummary>

          {/* Barra fija en móvil: total + CTA siempre a mano */}
          <div className={styles.mobileBar}>
            <span>
              <small>Total</small>
              <Price value={grand} />
            </span>
            <Button to="/checkout" size="lg">
              Finalizar compra
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
