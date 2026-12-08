import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import dayjs from "dayjs";
import { getAllOrders } from "../../api/orders";
import { OrderStatus, PageHeader, Stat, Stats } from "../components/ui";
import DataTable from "../components/data-table/data-table";
import FilterSelect from "../components/filter-select";
import Segmented from "../components/segmented";
import InvoiceDialog from "../components/invoice-dialog";
import { amountOf, fmtDate, money } from "../lib/format";
import { isPaid, statusOf } from "../lib/orders";
import { downloadCsv } from "../lib/export";
import { CountMoney } from "../components/count-up";

const ESTADOS = [
  ["all", "Todos"],
  ["COMPLETED", "Completada"],
  ["Pendiente", "Pendiente"],
  ["FAILED", "Fallida"],
];
const PERIODOS = [
  ["all", "Todo"],
  ["7", "Últimos 7 días"],
  ["30", "Últimos 30 días"],
  ["month", "Este mes"],
  ["range", "Rango…"],
];

export default function OrdersPage() {
  const [params, setParams] = useSearchParams();
  const [orders, setOrders] = useState(null);
  const [factura, setFactura] = useState(null);

  const get = (k, d) => params.get(k) ?? d;
  const set = (k, v, d) => {
    const next = new URLSearchParams(params);
    if (!v || v === d) next.delete(k);
    else next.set(k, v);
    setParams(next, { replace: true });
  };
  const q = get("q", "");
  const estado = get("status", "all");
  const tipo = get("type", "all");
  const periodo = get("period", "all");
  const desde = get("from", "");
  const hasta = get("to", "");

  useEffect(() => {
    getAllOrders()
      .then((r) => setOrders(r.data ?? []))
      .catch(() => setOrders([]));
  }, []);

  const rows = useMemo(() => {
    const now = dayjs();
    const range =
      periodo === "7" ? [now.subtract(6, "day").startOf("day"), null]
      : periodo === "30" ? [now.subtract(29, "day").startOf("day"), null]
      : periodo === "month" ? [now.startOf("month"), null]
      : periodo === "range" ? [desde ? dayjs(desde).startOf("day") : null, hasta ? dayjs(hasta).endOf("day") : null]
      : [null, null];
    const norm = (t) => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const needle = norm(q.trim());
    return (orders ?? []).filter(
      (o) =>
        (!needle || norm(`${o.codigo} ${o.cliente} ${o.productos}`).includes(needle)) &&
        (estado === "all" || o.estado === estado) &&
        (tipo === "all" || (o.tipo ?? "tienda") === tipo) &&
        (!range[0] || !dayjs(o.fecha).isBefore(range[0])) &&
        (!range[1] || !dayjs(o.fecha).isAfter(range[1]))
    );
  }, [orders, q, estado, tipo, periodo, desde, hasta]);

  const resumen = useMemo(() => {
    const pagadas = rows.filter(isPaid);
    return {
      total: rows.length,
      pagadas: pagadas.length,
      pendientes: rows.filter((o) => statusOf(o.estado).tone === "warn").length,
      fallidas: rows.filter((o) => o.estado === "FAILED").length,
      ingresos: pagadas.reduce((s, o) => s + amountOf(o), 0),
    };
  }, [rows]);

  const exportar = () =>
    downloadCsv(`ordenes-${dayjs().format("YYYY-MM-DD")}.csv`, [
      ["Orden", "Fecha", "Cliente", "Productos", "Unidades", "Tipo", "Estado", "Monto (C$)"],
      ...rows.map((o) => [
        o.codigo,
        fmtDate(o.fecha, "DD/MM/YYYY HH:mm"),
        o.cliente,
        o.productos,
        o.cantidad,
        o.tipo === "encargo" ? "Encargo" : "Tienda",
        statusOf(o.estado).label,
        amountOf(o).toFixed(2),
      ]),
    ]);

  const columns = [
    {
      id: "codigo",
      header: "Orden",
      primary: true,
      sort: (o) => o.codigo,
      cell: (o) => (
        <>
          <div className="mono adm-cell-main">{o.codigo}</div>
          <div className="adm-cell-sub">{o.tipo === "encargo" ? "Encargo" : "Tienda"}</div>
        </>
      ),
    },
    { id: "fecha", header: "Fecha", sort: (o) => dayjs(o.fecha).valueOf(), cell: (o) => <span className="num adm-nowrap">{fmtDate(o.fecha, "DD MMM, HH:mm")}</span> },
    { id: "cliente", header: "Cliente", sort: (o) => o.cliente, cell: (o) => <span className="adm-nowrap">{o.cliente}</span> },
    { id: "productos", header: "Productos", cell: (o) => <span className="adm-clamp" title={o.productos}>{o.productos}</span> },
    { id: "cantidad", header: "Unid.", align: "end", sort: (o) => o.cantidad, cell: (o) => o.cantidad },
    { id: "estado", header: "Estado", sort: (o) => statusOf(o.estado).label, cell: (o) => <span className="adm-nowrap"><OrderStatus estado={o.estado} /></span> },
    { id: "monto", header: "Monto", align: "end", sort: amountOf, cell: (o) => money(amountOf(o)) },
    {
      id: "factura",
      header: "Factura",
      align: "end",
      cell: (o) =>
        o.factura ? (
          <button type="button" className="adm-btn adm-btn--sm" onClick={() => setFactura(o.factura)} aria-label={`Ver factura de la orden ${o.codigo}`}>
            Ver factura
          </button>
        ) : (
          <span className="faint" title={o.estado === "FAILED" ? "El pago falló: no se emitió factura" : "Se emite cuando se completa el pago"}>
            —
          </span>
        ),
    },
  ];

  const hayFiltros = q || estado !== "all" || tipo !== "all" || periodo !== "all";

  return (
    <>
      <PageHeader
        title="Órdenes"
        subtitle="Compras de la tienda en línea, con su estado de pago y factura."
        actions={
          <button type="button" className="adm-btn" onClick={exportar} disabled={!rows.length}>
            <FileDownloadOutlinedIcon /> Exportar CSV
          </button>
        }
      />

      <Stats label="Resumen de órdenes">
        <Stat label="Ingresos" loading={!orders} value={<CountMoney value={resumen.ingresos} />} hint="Órdenes completadas" />
        <Stat label="Órdenes" loading={!orders} value={resumen.total} hint={hayFiltros ? "Con los filtros actuales" : "En total"} />
        <Stat label="Completadas" loading={!orders} value={resumen.pagadas} />
        <Stat label="Pendientes" loading={!orders} value={resumen.pendientes} />
        <Stat label="Fallidas" loading={!orders} value={resumen.fallidas} />
      </Stats>

      <DataTable
        caption="Órdenes de compra"
        noun="órdenes"
        nounOne="orden"
        rows={rows}
        loading={!orders}
        columns={columns}
        getRowKey={(o) => o.codigo}
        initialSort={{ id: "fecha", dir: "descending" }}
        searchText={(o) => `${o.codigo} ${o.cliente} ${o.productos}`}
        searchPlaceholder="Buscar por orden, cliente o producto"
        query={q}
        onQueryChange={(v) => set("q", v, "")}
        filters={
          <>
            <FilterSelect label="Estado" value={estado} onChange={(v) => set("status", v, "all")} options={ESTADOS} />
            <FilterSelect label="Periodo" value={periodo} onChange={(v) => set("period", v, "all")} options={PERIODOS} />
            {periodo === "range" && (
              <>
                <label className="adm-field">
                  Desde
                  <input className="adm-input" type="date" value={desde} onChange={(e) => set("from", e.target.value, "")} />
                </label>
                <label className="adm-field">
                  Hasta
                  <input className="adm-input" type="date" value={hasta} onChange={(e) => set("to", e.target.value, "")} />
                </label>
              </>
            )}
            <Segmented
              label="Tipo de pedido"
              value={tipo}
              onChange={(v) => set("type", v, "all")}
              options={[
                ["all", "Todas"],
                ["tienda", "Tienda"],
                ["encargo", "Encargo"],
              ]}
            />
          </>
        }
        toolbarEnd={
          hayFiltros && (
            <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setParams({}, { replace: true })}>
              Limpiar filtros
            </button>
          )
        }
      />

      <InvoiceDialog open={Boolean(factura)} facturaId={factura} onClose={() => setFactura(null)} />
    </>
  );
}
