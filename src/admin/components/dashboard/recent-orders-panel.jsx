import { Link } from "react-router-dom";
import { OrderStatus, Panel } from "../ui";
import { amountOf, fmtDate, money } from "../../lib/format";

/** Las 6 órdenes más recientes. */
export default function RecentOrdersPanel({ orders }) {
  return (
    <Panel
      title="Últimas órdenes"
      action={
        <Link to="/admin/orders" className="adm-btn adm-btn--ghost adm-btn--sm">
          Ver todas
        </Link>
      }
      flush
    >
      <div className="adm-table-wrap" role="region" aria-label="Últimas órdenes" tabIndex={0}>
        <table className="adm-table">
          <caption>Últimas órdenes</caption>
          <thead>
            <tr>
              <th scope="col">Orden</th>
              <th scope="col">Cliente</th>
              <th scope="col">Productos</th>
              <th scope="col">Estado</th>
              <th scope="col" data-align="end">
                Monto
              </th>
            </tr>
          </thead>
          <tbody>
            {(orders ?? []).slice(0, 6).map((o) => (
              <tr key={o.codigo}>
                <td data-primary="">
                  <div className="mono adm-cell-main">{o.codigo}</div>
                  <div className="adm-cell-sub">{fmtDate(o.fecha, "DD MMM, HH:mm")}</div>
                </td>
                <td data-label="Cliente">{o.cliente}</td>
                <td data-label="Productos">
                  <span className="adm-clamp" style={{ WebkitLineClamp: 1 }} title={o.productos}>
                    {o.productos}
                  </span>
                </td>
                <td data-label="Estado">
                  <OrderStatus estado={o.estado} />
                </td>
                <td data-label="Monto" data-align="end">
                  {money(amountOf(o))}
                </td>
              </tr>
            ))}
            {!orders && (
              <tr>
                <td colSpan={5}>
                  <span className="adm-skel" />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
