import { useEffect, useState } from "react";
import { useCart } from "../../context/cart-context";
import { getProfile } from "../../../api/profile";
import { toast } from "sonner";
import { capturePaypalOrder, createOrder, createPaypalOrder } from "../../../api/orders";
import { USE_MOCK } from "../../../config/app";
import { getShippingQuote, getShippingZones } from "../../../api/shipping";
import { totalsFor } from "../../lib/cart";
import { dedicationCost, useDedicationFee } from "../../lib/use-dedication-fee";
import { paymentSplit } from "../../lib/custom-order";
import { DEFAULT_PAYMENT, contactFromProfile, validate } from "./checkout-rules";

/** Formulario de checkout: valores (prellenados con el perfil), validación, montos y creación del pedido. */
export function useCheckout() {
  const { items, total, clear, extras, setExtras, loading: cartLoading } = useCart();
  const [zonas, setZonas] = useState([]);
  const [zonasLoading, setZonasLoading] = useState(true);
  const [values, setValues] = useState({ nombre: "", correo: "", telefono: "", direccion: "", zonaId: "", notas: "", pago: DEFAULT_PAYMENT, plan: "anticipo", departamento: "" });
  // Managua is delivered by our own couriers; any other department ships by Cargo Trans.
  const zonasDepto = !values.departamento ? [] : zonas.filter((z) => (values.departamento === "managua" ? z.carrier !== "cargo_trans" : z.carrier === "cargo_trans"));
  const zona = zonas.find((z) => String(z.id) === String(values.zonaId)) ?? null;
  const fee = useDedicationFee();
  const dedication = dedicationCost(extras, fee);
  // Cargo Trans no tiene precio fijo: el envío depende del peso del carrito y se cotiza en la API.
  const isCargo = zona?.carrier === "cargo_trans";
  const [cargoQuote, setCargoQuote] = useState(null);
  const [quoting, setQuoting] = useState(false);
  const [cargoError, setCargoError] = useState("");
  const zoneFee = isCargo ? (cargoQuote?.amountNio ?? 0) : (zona?.priceNio ?? 0);
  const { shipping, grand } = totalsFor(total, zoneFee, dedication);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const hasEncargo = items.some((i) => i.encargo);
  const split = paymentSplit(items, grand, hasEncargo ? values.plan : "completo");

  // Se vuelve a cotizar al cambiar de zona o al cambiar las cantidades del carrito (el peso cambia).
  useEffect(() => {
    if (!isCargo) {
      setCargoQuote(null);
      setQuoting(false);
      return undefined;
    }
    let alive = true;
    setQuoting(true);
    setCargoQuote(null);
    setCargoError("");
    getShippingQuote(zona.id)
      .then((quote) => alive && setCargoQuote(quote.shipping))
      .catch((error) => alive && setCargoError(error.message || "No se pudo calcular el envío a esa zona"))
      .finally(() => alive && setQuoting(false));
    return () => {
      alive = false;
    };
  }, [isCargo, zona?.id, total]);

  useEffect(() => {
    getShippingZones()
      .then(setZonas)
      .catch(() => toast.error("No se pudieron cargar las zonas de entrega"))
      .finally(() => setZonasLoading(false));
  }, []);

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
    // Con la dedicatoria activada el mensaje es obligatorio: el cargo ya aparece en el total, así que no se puede pagar sin texto.
    if (extras.gift && !extras.message.trim()) {
      toast.error("Escribe tu dedicatoria o desactívala en el carrito.");
      return false;
    }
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
    if (isCargo && (quoting || !cargoQuote)) {
      toast.error(cargoError || "Estamos calculando el envío a tu zona. Intenta de nuevo en un momento.");
      return;
    }
    // Con PayPal el cobro lo hacen los botones de PayPal, no este submit.
    if (!USE_MOCK && values.pago === "paypal") return;
    setSubmitting(true);
    try {
      const orden = await createOrder({ items, cliente: { ...values, zona }, plan: hasEncargo ? values.plan : undefined, dedicatoria: extras.gift ? extras.message.trim() : undefined });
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
    if (isCargo && (quoting || !cargoQuote)) throw new Error("Estamos calculando el envío a tu zona. Intenta de nuevo en un momento.");
    return createPaypalOrder({ ...values, zona }, extras.gift ? extras.message.trim() : undefined);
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

  return { items, total, cartLoading, zonas, zonasDepto, zonasLoading, zona, shipping, quoting, dedication, values, errors, set, submit, submitting, order, hasEncargo, split, startPaypal, approvePaypal };
}
