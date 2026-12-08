import { OrderStatus } from "../ui";
import { amountOf, fmtDate, money } from "../../lib/format";

/** Últimas 10 órdenes de un cliente. */
export default function UserOrdersList({ orders }) {
  return (
    <ul className="adm-list adm-panel">
      {orders.length === 0 && <li className="adm-empty">Todavía no ha comprado.</li>}
      {orders.slice(0, 10).map((o) => (
        <li key={o.codigo} className="adm-row" style={{ padding: "0.6rem 0.75rem", justifyContent: "space-between" }}>
          <div style={{ minInlineSize: 0 }}>
            <div className="adm-clamp" style={{ WebkitLineClamp: 1 }}>
              {o.productos}
            </div>
            <div className="adm-cell-sub num">
              {fmtDate(o.fecha)} · {money(amountOf(o))}
            </div>
          </div>
          <span style={{ flex: "none", whiteSpace: "nowrap" }}>
            <OrderStatus estado={o.estado} />
          </span>
        </li>
      ))}
    </ul>
  );
}
