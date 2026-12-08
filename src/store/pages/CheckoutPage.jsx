import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getProfile } from "../../Api/user/profile";
import { createOrden } from "../../Api/user/ordenes";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Field } from "../components/ui/Field";
import { Icon } from "../components/ui/Icon";
import { OrderSummary } from "../components/product/OrderSummary";
import { totalsFor } from "../lib/cart";
import { formatPrice } from "../lib/format";
import { ENCARGO, deliveryWindow, formatWindow, paymentSplit } from "../lib/encargo";
import styles from "./CheckoutPage.module.css";

const PAYMENT = [
  { id: "paypal", label: "PayPal", hint: "Serás redirigido para pagar de forma segura." },
  { id: "tarjeta", label: "Tarjeta de crédito o débito", hint: "Visa, Mastercard, AmEx." },
  { id: "transferencia", label: "Transferencia bancaria", hint: "BAC, Banpro o Lafise. Te enviamos los datos por WhatsApp." },
  { id: "contraentrega", label: "Efectivo contra entrega", hint: "Solo Managua. Pagas al recibir." },
];

const PLANES = [
  { id: "anticipo", label: `Anticipo del ${ENCARGO.anticipo * 100}%`, hint: "Pagas la mitad del encargo hoy y el resto cuando lo recibas." },
  { id: "completo", label: "Pago completo", hint: "Pagas todo hoy y al recibir no debes nada." },
];

const validate = (v) => {
  const e = {};
  if (!v.nombre.trim()) e.nombre = "Escribe tu nombre completo.";
  if (!/^\S+@\S+\.\S+$/.test(v.correo)) e.correo = "Escribe un correo válido.";
  if (v.telefono.replace(/\D/g, "").length < 8) e.telefono = "El teléfono debe tener al menos 8 dígitos.";
  if (!v.direccion.trim()) e.direccion = "Necesitamos la dirección de entrega.";
  if (!v.ciudad.trim()) e.ciudad = "Indica la ciudad.";
  return e;
};

export default function CheckoutPage() {
  useDocumentTitle("Checkout");
  const { items, total, clear, extras, setExtras } = useCart();
  const { grand } = totalsFor(total);
  const [values, setValues] = useState({ nombre: "", correo: "", telefono: "", direccion: "", ciudad: "Managua", notas: extras.message || "", pago: "paypal", plan: "anticipo" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const hasEncargo = items.some((i) => i.encargo);
  const split = paymentSplit(items, grand, hasEncargo ? values.plan : "completo");

  // Prellenar con el perfil del cliente
  useEffect(() => {
    getProfile()
      .then((p) =>
        setValues((v) => ({
          ...v,
          nombre: `${p.persona.nombres} ${p.persona.apellidos}`,
          correo: p.correo,
          telefono: p.telefono ?? "",
          direccion: p.persona.direccion ?? "",
        }))
      )
      .catch(() => {});
  }, []);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.querySelector(`[name="${first}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const orden = await createOrden({ items, cliente: values, plan: hasEncargo ? values.plan : undefined });
      await clear();
      setExtras({ gift: false, message: "" });
      setOrder({ ...orden, total: grand, hoy: split.hoy, saldo: split.saldo });
      window.scrollTo({ top: 0 });
    } finally {
      setSubmitting(false);
    }
  };

  if (order) {
    return (
      <div className="container">
        <div className={styles.success} role="status">
          <span className={styles.check}><Icon name="check" size={34} strokeWidth={2.5} /></span>
          <p className="eyebrow">Pedido #{order.orderId}</p>
          <h1>¡Gracias por tu compra!</h1>
          <p className="text-muted">
            Te enviamos la confirmación a <strong>{values.correo}</strong>. Pagaste <strong>{formatPrice(order.hoy)}</strong>
            {order.saldo > 0 && <> y pagarás <strong>{formatPrice(order.saldo)}</strong> al recibir tu encargo</>}.
          </p>
          {order.tipo === "encargo" && (
            <p className="text-muted">Tu encargo llega {formatWindow([new Date(order.entregaDesde), new Date(order.entregaHasta)])}. Puedes seguirlo en Mi cuenta.</p>
          )}
          <div className={styles.successCtas}>
            <Button to="/cuenta">Ver mis pedidos</Button>
            <Button to="/tienda" variant="secondary">Seguir comprando</Button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container">
        <EmptyState title="No hay nada que pagar" action={<Button to="/tienda">Ir a la tienda</Button>}>
          Agrega productos al carrito para continuar.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container">
      <header className={styles.head}>
        <Link to="/carrito" className={styles.back}><Icon name="arrowLeft" size={18} /> Volver al carrito</Link>
        <h1>Checkout</h1>
      </header>
      <div className={styles.layout}>
        <form onSubmit={submit} noValidate className={styles.form} aria-describedby="checkout-note">
          <fieldset>
            <legend><span>1</span> Contacto</legend>
            <div className={styles.grid2}>
              <Field label="Nombre completo" name="nombre" autoComplete="name" value={values.nombre} onChange={set("nombre")} error={errors.nombre} required />
              <Field label="Teléfono" name="telefono" type="tel" autoComplete="tel" inputMode="tel" value={values.telefono} onChange={set("telefono")} error={errors.telefono} required />
            </div>
            <Field label="Correo electrónico" name="correo" type="email" autoComplete="email" value={values.correo} onChange={set("correo")} error={errors.correo} required />
          </fieldset>

          <fieldset>
            <legend><span>2</span> Entrega</legend>
            <Field label="Dirección" name="direccion" autoComplete="street-address" value={values.direccion} onChange={set("direccion")} error={errors.direccion} hint="Barrio, calle y referencias" required />
            <div className={styles.grid2}>
              <Field label="Ciudad" name="ciudad" autoComplete="address-level2" value={values.ciudad} onChange={set("ciudad")} error={errors.ciudad} required />
              <Field label="Dedicatoria (opcional)" name="notas" value={values.notas} onChange={set("notas")} hint="La escribimos a mano en la tarjeta de regalo" />
            </div>
          </fieldset>

          <fieldset>
            <legend><span>3</span> Pago</legend>
            {hasEncargo && (
              <div className={styles.encargo}>
                <p>
                  Tu carrito tiene camisetas por encargo: llegan {formatWindow(deliveryWindow())} y te entregamos todo junto. ¿Cómo quieres pagarlas?
                </p>
                <div className={styles.payments} role="radiogroup" aria-label="Forma de pago del encargo">
                  {PLANES.map((p) => (
                    <label key={p.id} className={styles.payment}>
                      <input type="radio" name="plan" value={p.id} checked={values.plan === p.id} onChange={set("plan")} />
                      <span>
                        <strong>{p.label}</strong>
                        <small>{p.hint}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}
            <div className={styles.payments}>
              {PAYMENT.map((p) => (
                <label key={p.id} className={styles.payment}>
                  <input type="radio" name="pago" value={p.id} checked={values.pago === p.id} onChange={set("pago")} />
                  <span>
                    <strong>{p.label}</strong>
                    <small>{p.hint}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <Button type="submit" size="lg" full loading={submitting}>
            <Icon name="lock" size={18} /> Pagar {formatPrice(split.hoy)}
          </Button>
          <p id="checkout-note" className={styles.note}>Modo demostración: no se realizará ningún cobro real.</p>
        </form>

        <OrderSummary items={items} total={total} showItems split={split} />
      </div>
    </div>
  );
}
