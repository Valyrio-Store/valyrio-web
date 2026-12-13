import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Icon } from "../ui/icon";
import { formatPrice } from "../../lib/format";
import { deliveryWindow, formatWindow } from "../../lib/custom-order";
import { RadioCards } from "./radio-cards";
import { PAYMENT, PLANES } from "./checkout-rules";
import { PaypalButtons } from "./paypal-buttons";
import { USE_MOCK } from "../../../config/app";
import styles from "./checkout.module.css";

/** Formulario en tres pasos: contacto, entrega y pago. */
export function CheckoutForm({ values, errors, set, onSubmit, submitting, hasEncargo, payToday, startPaypal, approvePaypal }) {
  return (
    <form onSubmit={onSubmit} noValidate className={styles.form} aria-describedby="checkout-note">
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
            <RadioCards name="plan" options={PLANES} value={values.plan} onChange={set("plan")} label="Forma de pago del encargo" />
          </div>
        )}
        <RadioCards name="pago" options={PAYMENT} value={values.pago} onChange={set("pago")} />
      </fieldset>

      {!USE_MOCK && values.pago === "paypal" ? (
        <PaypalButtons createOrder={startPaypal} onApprove={approvePaypal} disabled={submitting} />
      ) : (
        <Button type="submit" size="lg" full loading={submitting}>
          <Icon name="lock" size={18} />{" "}
          {USE_MOCK ? `Pagar ${formatPrice(payToday)}` : "Hacer pedido por WhatsApp"}
        </Button>
      )}
      <p id="checkout-note" className={styles.note}>
        {USE_MOCK
          ? "Modo demostración: no se realizará ningún cobro real."
          : values.pago === "paypal"
            ? "Pago procesado por PayPal. Tu pedido se confirma al instante."
            : "No pagas todavía: creamos tu pedido y te abrimos WhatsApp para coordinar el pago."}
      </p>
    </form>
  );
}
