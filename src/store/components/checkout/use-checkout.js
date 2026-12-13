import { useEffect, useState } from "react";
import { useCart } from "../../context/cart-context";
import { getProfile } from "../../../api/profile";
import { toast } from "react-toastify";
import { capturePaypalOrder, createOrder, createPaypalOrder } from "../../../api/orders";
import { USE_MOCK } from "../../../config/app";
import { totalsFor } from "../../lib/cart";
import { paymentSplit } from "../../lib/custom-order";
import { DEFAULT_PAYMENT, contactFromProfile, validate } from "./checkout-rules";

/** Formulario de checkout: valores (prellenados con el perfil), validación, montos y creación del pedido. */
export function useCheckout() {
  const { items, total, clear, extras, setExtras } = useCart();
  const { grand } = totalsFor(total);
  const [values, setValues] = useState({ nombre: "", correo: "", telefono: "", direccion: "", ciudad: "Managua", notas: extras.message || "", pago: DEFAULT_PAYMENT, plan: "anticipo" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const hasEncargo = items.some((i) => i.encargo);
  const split = paymentSplit(items, grand, hasEncargo ? values.plan : "completo");

  // Prellenar con el perfil del cliente
  useEffect(() => {
    getProfile()
      .then((p) => setValues((v) => ({ ...v, ...contactFromProfile(p) })))
      .catch(() => {});
  }, []);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  /** Valida el formulario; si falta algo enfoca el primer campo y devuelve false. */
  const isValid = () => {
    const errs = validate(values);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) document.querySelector(`[name="${first}"]`)?.focus();
    return !first;
  };

  const finish = async (orden) => {
    await clear();
    setExtras({ gift: false, message: "" });
    setOrder({ ...orden, total: orden.total ?? grand, hoy: split.hoy, saldo: split.saldo });
    window.scrollTo({ top: 0 });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!isValid()) return;
    // Con PayPal el cobro lo hacen los botones de PayPal, no este submit.
    if (!USE_MOCK && values.pago === "paypal") return;
    setSubmitting(true);
    try {
      const orden = await createOrder({ items, cliente: values, plan: hasEncargo ? values.plan : undefined });
      await finish(orden);
    } catch (error) {
      toast.error(error.message || "No se pudo crear el pedido");
    } finally {
      setSubmitting(false);
    }
  };

  /** PayPal paso 1: la API arma el cobro desde el carrito (el front no manda montos). */
  const startPaypal = async () => {
    if (!isValid()) throw new Error("Revisa los datos del formulario");
    return createPaypalOrder(values);
  };

  /** PayPal paso 2: la API verifica el pago con PayPal y crea el pedido. */
  const approvePaypal = async (data) => {
    setSubmitting(true);
    try {
      await finish(await capturePaypalOrder(data.orderID));
    } catch (error) {
      toast.error(error.message || "No se pudo confirmar el pago");
    } finally {
      setSubmitting(false);
    }
  };

  return { items, total, values, errors, set, submit, submitting, order, hasEncargo, split, startPaypal, approvePaypal };
}
