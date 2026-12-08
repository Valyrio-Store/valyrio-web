import { useEffect, useRef, useState } from "react";
import { money } from "../lib/format";

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Arranca rápido y frena al final, como un contador que "se asienta" en la cifra.
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Número que cuenta desde 0 (o desde el valor anterior) hasta `value`.
 * - `paused`: no arranca hasta que sea false (p. ej. mientras se ve la bienvenida).
 * - Con prefers-reduced-motion se muestra la cifra final directamente.
 * - El valor final va en aria-label para que el lector de pantalla no lea cada paso.
 */
export function useCountUp(value, { duration = 1400, paused = false } = {}) {
  const target = Number(value) || 0;
  const [shown, setShown] = useState(() => (reducedMotion() ? target : 0));
  const from = useRef(0);

  useEffect(() => {
    if (paused) return;
    if (reducedMotion()) {
      setShown(target);
      from.current = target;
      return;
    }
    const start = from.current;
    let raf;
    let t0;
    const tick = (now) => {
      t0 ??= now;
      const p = Math.min(1, (now - t0) / duration);
      const v = start + (target - start) * easeOutExpo(p);
      setShown(v);
      from.current = v;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, paused]);

  return shown;
}

export function CountUp({ value, format = (n) => String(Math.round(n)), duration, paused, className }) {
  const n = useCountUp(value, { duration, paused });
  // Redondeo a entero mientras corre; al final, el valor exacto (puede tener decimales).
  const done = Math.abs(n - (Number(value) || 0)) < 0.005;
  return (
    <span className={`adm-count${className ? ` ${className}` : ""}`} aria-label={format(Number(value) || 0)}>
      <span aria-hidden="true">{format(done ? Number(value) || 0 : Math.round(n))}</span>
    </span>
  );
}

/** Monto en córdobas que cuenta desde 0: "C$ 0" → "C$ 12,500". */
export const CountMoney = ({ value, paused }) => <CountUp value={value} format={money} paused={paused} />;
