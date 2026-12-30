import { useEffect, useState } from "react";
import { getStoreSettings } from "../../api/settings";

/** Mientras no llega la tarifa de la API se muestra este valor; el cobro real lo decide siempre la API. */
const FALLBACK_FEE = 20;

let cached = null;
let pending = null;

const load = () => {
  pending ??= getStoreSettings()
    .then((s) => (cached = Number(s.dedicationFeeNio)))
    .catch(() => FALLBACK_FEE)
    .finally(() => (pending = null));
  return pending;
};

/** Tarifa en córdobas de la tarjeta de dedicatoria (se pide una vez y se reutiliza). */
export function useDedicationFee() {
  const [fee, setFee] = useState(cached ?? FALLBACK_FEE);
  useEffect(() => {
    let alive = true;
    load().then((value) => alive && setFee(value));
    return () => {
      alive = false;
    };
  }, []);
  return fee;
}

/** Se invalida al cambiar la tarifa desde el admin para que la tienda la pida de nuevo. */
export const forgetDedicationFee = () => {
  cached = null;
};

/** Lo que cuesta la dedicatoria del carrito: solo si hay texto escrito. */
/** El cargo aparece en cuanto se activa la dedicatoria; el checkout exige el texto antes de pagar. */
export const dedicationCost = (extras, fee) => (extras?.gift ? fee : 0);
