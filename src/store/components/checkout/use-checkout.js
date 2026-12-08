import { useEffect, useState } from "react";
import { useCart } from "../../context/cart-context";
import { getProfile } from "../../../api/profile";
import { createOrden } from "../../../api/orders";
import { totalsFor } from "../../lib/cart";
import { paymentSplit } from "../../lib/custom-order";
import { contactFromProfile, validate } from "./checkout-rules";

/** Formulario de checkout: valores (prellenados con el perfil), validación, montos y creación del pedido. */
export function useCheckout() {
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
      .then((p) => setValues((v) => ({ ...v, ...contactFromProfile(p) })))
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

  return { items, total, values, errors, set, submit, submitting, order, hasEncargo, split };
}
