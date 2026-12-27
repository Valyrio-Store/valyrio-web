import { Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks/use-document-title";
import { Button } from "../components/ui/button";
import { EmptyState } from "../components/ui/empty-state";
import { Icon } from "../components/ui/icon";
import { OrderSummary } from "../components/product/order-summary";
import { CheckoutForm } from "../components/checkout/checkout-form";
import { OrderSuccess } from "../components/checkout/order-success";
import { useCheckout } from "../components/checkout/use-checkout";
import styles from "../components/checkout/checkout.module.css";

/** Checkout: formulario + resumen; al pagar muestra la confirmación. */
export default function CheckoutPage() {
  useDocumentTitle("Checkout");
  const { items, total, zonas, zona, shipping, values, errors, set, submit, submitting, order, hasEncargo, split, startPaypal, approvePaypal } = useCheckout();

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
        <CheckoutForm zonas={zonas} values={values} errors={errors} set={set} onSubmit={submit} submitting={submitting} hasEncargo={hasEncargo} payToday={split.hoy} startPaypal={startPaypal} approvePaypal={approvePaypal} />
        <OrderSummary items={items} total={total} shipping={shipping} zoneName={zona?.name} showItems split={split} />
      </div>
    </div>
  );
}
