import { CountUp } from "../count-up";
import { money } from "../../lib/format";

// Cifras que cuentan desde 0. Si la bienvenida está en pantalla (paused), esperan a que se cierre.
export const Money = ({ v, paused }) => <CountUp value={v} format={money} paused={paused} />;
export const Num = ({ v, paused }) => <CountUp value={v} paused={paused} />;

/** Variación porcentual contra los 7 días anteriores. */
export function Delta({ now, before }) {
  if (!before) return null;
  const pct = ((now - before) / before) * 100;
  return (
    <span className={pct >= 0 ? "adm-delta--up" : "adm-delta--down"}>
      {pct >= 0 ? "+" : "−"}
      {Math.abs(pct).toFixed(0)}% vs. 7 días anteriores
    </span>
  );
}
