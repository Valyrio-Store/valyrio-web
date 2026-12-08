import { money } from "../../lib/format";
import { etapaIndex } from "../../lib/orders";
import CustomOrderItems from "./custom-order-items";
import DeliveryWindow from "./delivery-window";
import BalanceLabel from "./balance-label";
import StageActions from "./stage-actions";
import { atrasado, cliente } from "./custom-order-utils";

/** Tarjeta de un encargo en el tablero. */
export default function CustomOrderCard({ o, column, busy, onMove }) {
  return (
    <article className="adm-card" data-late={atrasado(o) || undefined}>
      <div className="adm-row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
        <b style={{ fontWeight: 600 }}>{cliente(o)}</b>
        <span className="num">{money(o.total)}</span>
      </div>
      <div className="adm-cell-sub mono">{o.orderId}</div>
      <div style={{ marginBlockStart: 6 }}>
        <CustomOrderItems o={o} />
      </div>
      <div className="adm-row" style={{ justifyContent: "space-between", marginBlockStart: 8, fontSize: "0.8125rem" }}>
        <DeliveryWindow o={o} />
        <BalanceLabel o={o} prefix="Saldo " />
      </div>
      {column !== "entregado" || etapaIndex(o.etapa) > 0 ? (
        <div className="adm-card__foot">
          <StageActions o={o} busy={busy} onMove={onMove} />
        </div>
      ) : null}
    </article>
  );
}
