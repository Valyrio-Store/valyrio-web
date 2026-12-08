import { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import dayjs from "dayjs";
import { getStats } from "../../Api/user/stats";
import { getEncargos, getResumeOrdenes } from "../../Api/user/ordenes";
import { getAllProuducs } from "../../Api/user/productsApi";
import { OrderStatus, PageHeader, Panel, Stat, Stats, Status } from "../components/ui";
import SalesChart, { ChartTypePicker, useChartType } from "../components/SalesChart";
import ReportDialog from "../components/ReportDialog";
import { CountUp } from "../components/CountUp";
import { amountOf, fmtDate, isPaid, money, stockState, totalStock } from "../lib";

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

const sumSince = (orders, from, to = dayjs().add(1, "minute")) =>
  orders
    .filter((o) => isPaid(o) && !dayjs(o.fecha).isBefore(from) && dayjs(o.fecha).isBefore(to))
    .reduce((acc, o) => ({ total: acc.total + amountOf(o), count: acc.count + 1 }), { total: 0, count: 0 });

// Cifras que cuentan desde 0. Si la bienvenida está en pantalla (paused), esperan a que se cierre.
const Money = ({ v, paused }) => <CountUp value={v} format={money} paused={paused} />;
const Num = ({ v, paused }) => <CountUp value={v} paused={paused} />;

function Delta({ now, before }) {
  if (!before) return null;
  const pct = ((now - before) / before) * 100;
  return (
    <span className={pct >= 0 ? "adm-delta--up" : "adm-delta--down"}>
      {pct >= 0 ? "+" : "−"}
      {Math.abs(pct).toFixed(0)}% vs. 7 días anteriores
    </span>
  );
}

export default function DashboardPage() {
  const { user, intro } = useOutletContext() ?? {};
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState(null);
  const [products, setProducts] = useState([]);
  const [encargos, setEncargos] = useState([]);
  const [report, setReport] = useState(false);
  const [chartType, setChartType] = useChartType();

  useEffect(() => {
    getStats().then((r) => setStats(r.data)).catch(() => setStats({}));
    getResumeOrdenes().then((r) => setOrders(r.data ?? [])).catch(() => setOrders([]));
    getAllProuducs().then(setProducts).catch(() => {});
    getEncargos().then((r) => setEncargos(r.ordenes)).catch(() => {});
  }, []);

  const kpi = useMemo(() => {
    if (!orders) return null;
    const today = dayjs().startOf("day");
    return {
      hoy: sumSince(orders, today),
      d7: sumSince(orders, today.subtract(6, "day")),
      prev7: sumSince(orders, today.subtract(13, "day"), today.subtract(6, "day")),
      d30: sumSince(orders, today.subtract(29, "day")),
    };
  }, [orders]);

  const tareas = useMemo(() => {
    const t = [];
    const atrasados = encargos.filter((o) => o.etapa !== "entregado" && o.entregaHasta && dayjs(o.entregaHasta).isBefore(dayjs(), "day"));
    const listos = encargos.filter((o) => o.etapa === "listo");
    const pendientes = (orders ?? []).filter((o) => o.estado === "Pendiente" || o.estado === "PENDING");
    if (atrasados.length) t.push({ to: "/admin/encargos", tone: "bad", text: plural(atrasados.length, "encargo atrasado", "encargos atrasados"), meta: "Pasó la fecha prometida" });
    if (listos.length)
      t.push({ to: "/admin/encargos", tone: "info", text: plural(listos.length, "encargo listo para entregar", "encargos listos para entregar"), meta: `Saldo ${money(listos.reduce((s, o) => s + Number(o.saldo || 0), 0))}` });
    if (pendientes.length) t.push({ to: "/admin/ordenes?estado=Pendiente", tone: "warn", text: plural(pendientes.length, "orden con pago pendiente", "órdenes con pago pendiente"), meta: "Revisar pago" });
    products
      .map((p) => ({ p, s: stockState(p), n: totalStock(p) }))
      .filter((x) => x.s.id === "agotado" || x.s.id === "bajo")
      .sort((a, b) => (a.n ?? 0) - (b.n ?? 0))
      .forEach(({ p, s, n }) =>
        t.push({ to: `/admin/productos?q=${encodeURIComponent(p.name)}`, tone: s.tone, text: p.name, meta: s.id === "agotado" ? "Agotado" : `Quedan ${n}` })
      );
    return t;
  }, [encargos, orders, products]);

  return (
    <>
      <PageHeader
        title="Resumen"
        subtitle={`${user?.persona?.nombres ? `Hola, ${user.persona.nombres}. ` : ""}Datos al ${dayjs().format("D [de] MMMM, HH:mm")}.`}
        actions={
          <button type="button" className="adm-btn" onClick={() => setReport(true)}>
            <DescriptionOutlinedIcon /> Reporte de 15 días
          </button>
        }
      />

      <Stats label="Ventas">
        <Stat
          label="Ventas de hoy"
          loading={!kpi}
          value={kpi && <Money paused={intro} v={kpi.hoy.total} />}
          hint={kpi && (
            <>
              <Num paused={intro} v={kpi.hoy.count} /> {kpi.hoy.count === 1 ? "orden pagada" : "órdenes pagadas"}
            </>
          )}
        />
        <Stat label="Últimos 7 días" loading={!kpi} value={kpi && <Money paused={intro} v={kpi.d7.total} />} hint={kpi && <Delta now={kpi.d7.total} before={kpi.prev7.total} />} />
        <Stat
          label="Últimos 30 días"
          loading={!kpi}
          value={kpi && <Money paused={intro} v={kpi.d30.total} />}
          hint={kpi && (
            <>
              <Num paused={intro} v={kpi.d30.count} /> órdenes pagadas
            </>
          )}
        />
        <Stat label="Ticket promedio" loading={!kpi} value={kpi && <Money paused={intro} v={kpi.d30.count ? Math.round(kpi.d30.total / kpi.d30.count) : 0} />} hint="Últimos 30 días" />
      </Stats>

      <div className="adm-grid-2">
        <Panel
          title="Ventas por día, últimos 30 días"
          action={
            <div className="adm-chart-tools">
              {stats?.totalDiario != null && (
                <span className="muted num">
                  <Money paused={intro} v={stats.totalDiario} />
                </span>
              )}
              <ChartTypePicker value={chartType} onChange={setChartType} />
            </div>
          }
        >
          {stats ? <SalesChart ventas={stats.ventasDiarias} days={30} height={260} type={chartType} /> : <span className="adm-skel" style={{ blockSize: 260 }} />}
        </Panel>

        <Panel title="Pendientes" action={<span className="muted num"><Num paused={intro} v={tareas.length} /></span>} flush>
          {tareas.length === 0 ? (
            <p className="adm-empty">Sin pendientes por ahora.</p>
          ) : (
            <ul className="adm-list" style={{ maxBlockSize: 300, overflowY: "auto", overflowX: "hidden" }}>
              {tareas.map((t, i) => (
                <li key={i}>
                  <Link to={t.to}>
                    <Status tone={t.tone}>
                      <span className="adm-clamp" style={{ WebkitLineClamp: 1 }}>
                        {t.text}
                      </span>
                    </Status>
                    <span className="adm-list__meta muted">{t.meta}</span>
                    <ChevronRightRoundedIcon fontSize="small" className="faint" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        title="Últimas órdenes"
        action={
          <Link to="/admin/ordenes" className="adm-btn adm-btn--ghost adm-btn--sm">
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

      <ReportDialog open={report} onClose={() => setReport(false)} />
    </>
  );
}
