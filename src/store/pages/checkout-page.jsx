import { Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks/use-document-title";
import { Button } from "../components/ui/button";
import { EmptyState } from "../components/ui/empty-state";
import { Icon } from "../components/ui/icon";
import { OrderSummary } from "../components/product/order-summary";
import { Skeleton } from "../components/ui/skeleton";
import { CheckoutForm } from "../components/checkout/checkout-form";
import { OrderSuccess } from "../components/checkout/order-success";
import { useCheckout } from "../components/checkout/use-checkout";
import styles from "../components/checkout/checkout.module.css";

/** Mientras carga el carrito: la misma forma que el checkout (formulario a la izquierda, resumen a la derecha). */
function CheckoutSkeleton() {
  return (
    <div className="container" aria-busy="true" aria-label="Cargando checkout">
      <header className={styles.head}>
        <Skeleton width={120} height={14} />
        <Skeleton width={220} height={40} />
      </header>
      <div className={styles.layout}>
        <div>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ display: "grid", gap: "var(--space-3)", marginBottom: "var(--space-6)" }}>
              <Skeleton width="30%" height={20} />
              <Skeleton height={44} radius="var(--radius)" />
              <Skeleton height={44} radius="var(--radius)" />
            </div>
          ))}
          <Skeleton height={52} radius="var(--radius-pill)" />
        </div>
        <aside style={{ display: "grid", gap: "var(--space-3)", alignSelf: "start" }}>
          <Skeleton width="50%" height={22} />
          <Skeleton height={64} radius="var(--radius)" />
          <Skeleton height={14} />
          <Skeleton height={14} />
          <Skeleton height={22} width="70%" />
        </aside>
      </div>
    </div>
  );
}

/** Checkout: formulario + resumen; al pagar muestra la confirmación. */
export default function CheckoutPage() {
  useDocumentTitle("Checkout");
  const { items, total, cartLoading, zonasDepto, zonasLoading, zona, shipping, quoting, cargoError, values, errors, set, submit, submitting, order, hasEncargo, split, startPaypal, approvePaypal } = useCheckout();

  if (cartLoading && !order) return <CheckoutSkeleton />;
  if (order) return <OrderSuccess order={order} email={values.correo} />;

  if (items.length === 0) {
    return (
      <div className="container">
        <EmptyState title="No hay nada que pagar" action={<Button to="/shop">Ir a la tienda</Button>}>
          Agrega productos al carrito para continuar.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container">
      <header className={styles.head}>
        <Link to="/cart" className={styles.back}><Icon name="arrowLeft" size={18} /> Volver al carrito</Link>
        <h1>Checkout</h1>
      </header>
      <div className={styles.layout}>
        <CheckoutForm zonas={zonasDepto} zonasLoading={zonasLoading} cargoError={cargoError} values={values} errors={errors} set={set} onSubmit={submit} submitting={submitting} hasEncargo={hasEncargo} payToday={split.hoy} startPaypal={startPaypal} approvePaypal={approvePaypal} />
        <OrderSummary items={items} total={total} shipping={shipping} quoting={quoting} zoneName={zona?.name} showItems split={split} payingWithPaypal={values.pago === "paypal"} />
      </div>
    </div>
  );
}
