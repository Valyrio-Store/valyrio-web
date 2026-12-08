import { useCart } from "../../context/cart-context";
import { useDialog } from "../../hooks/use-dialog";
import { Button } from "../ui/button";
import { EmptyState } from "../ui/empty-state";
import { Icon } from "../ui/icon";
import { Price } from "../ui/price";
import { Skeleton } from "../ui/skeleton";
import { CartLine } from "../product/cart-line";
import { CartUpsell } from "../product/cart-upsell";
import { GiftOptions } from "../product/gift-options";
import { ShippingProgress } from "../product/shipping-progress";
import { totalsFor } from "../../lib/cart";
import drawer from "./drawer.module.css";
import styles from "./cart-drawer.module.css";

export function CartDrawer() {
  const { items, total, count, isOpen, close, loading } = useCart();
  const dialog = useDialog(isOpen, close);
  const { shipping, grand } = totalsFor(total);

  return (
    <dialog {...dialog} className={drawer.drawer} aria-labelledby="cart-title">
      <div className={drawer.head}>
        <h2 id="cart-title">Tu carrito {count > 0 && <span className={styles.count}>{count}</span>}</h2>
        <button className={drawer.close} onClick={close} aria-label="Cerrar carrito">
          <Icon name="close" />
        </button>
      </div>
      {loading ? (
        <div className={drawer.body} aria-busy="true" aria-label="Cargando carrito">
          <Skeleton height={56} radius="var(--radius)" />
          {[0, 1].map((i) => (
            <div key={i} className={styles.skLine}>
              <Skeleton height={105} radius="var(--radius-sm)" />
              <div className={styles.skText}>
                <Skeleton width="70%" />
                <Skeleton width="35%" height={12} />
                <Skeleton width={100} height={32} radius="var(--radius-pill)" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className={drawer.body}>
          <EmptyState title="Tu carrito está vacío" action={<Button to="/tienda" onClick={close}>Explorar la tienda</Button>}>
            Lentes, plata 925, relojes, perfumes y billeteras te esperan.
          </EmptyState>
          <CartUpsell title="Lo más pedido" limit={3} onNavigate={close} />
        </div>
      ) : (
        <>
          <div className={`${drawer.body} ${styles.body}`}>
            <ShippingProgress total={total} />
            <ul role="list" className={styles.lines}>
              {items.map((item) => (
                <CartLine key={item.carritoItem_Id} item={item} onNavigate={close} />
              ))}
            </ul>
            <GiftOptions compact />
            <CartUpsell limit={2} onNavigate={close} />
          </div>
          <div className={drawer.foot}>
            <dl className={styles.rows}>
              <div><dt>Subtotal</dt><dd><Price value={total} /></dd></div>
              <div><dt>Envío</dt><dd>{shipping === 0 ? "Gratis" : <Price value={shipping} />}</dd></div>
              <div className={styles.total}><dt>Total</dt><dd><Price value={grand} /></dd></div>
            </dl>
            <Button to="/checkout" onClick={close} full size="lg">
              <Icon name="lock" size={18} /> Finalizar compra
            </Button>
            <Button to="/carrito" onClick={close} variant="ghost" full>
              Ver carrito
            </Button>
          </div>
        </>
      )}
    </dialog>
  );
}
