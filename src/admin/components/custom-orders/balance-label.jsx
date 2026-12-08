import { money } from "../../lib/format";
import { conSaldo } from "./custom-order-utils";

/** Saldo pendiente en color de aviso, o "Pagado". */
export default function BalanceLabel({ o, prefix = "" }) {
  return conSaldo(o) ? <span style={{ color: "var(--a-warn)" }}>{prefix}{money(o.saldo)}</span> : <span className="faint">Pagado</span>;
}
