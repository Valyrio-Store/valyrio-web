import { Status } from "../ui";
import { fmtDate } from "../../lib/format";
import { atrasado } from "./custom-order-utils";

/** Rango de entrega prometido, o "Atrasado" si ya pasó. */
export default function DeliveryWindow({ o }) {
  if (o.etapa === "entregado") return <span className="faint">Entregado</span>;
  if (!o.entregaHasta) return "—";
  return atrasado(o) ? (
    <Status tone="bad">Atrasado desde {fmtDate(o.entregaHasta, "DD MMM")}</Status>
  ) : (
    <span className="num">
      {fmtDate(o.entregaDesde, "DD")}–{fmtDate(o.entregaHasta, "DD MMM")}
    </span>
  );
}
