import { useMemo } from "react";
import dayjs from "dayjs";
import DataTable from "../data-table/data-table";
import FilterSelect from "../filter-select";
import { fmtDate, money } from "../../lib/format";
import { ETAPAS, etapaIndex } from "../../lib/orders";
import CustomOrderItems from "./custom-order-items";
import DeliveryWindow from "./delivery-window";
import BalanceLabel from "./balance-label";
import StageActions from "./stage-actions";
import { cliente, conSaldo, etapaDe, etapaId, texto } from "./custom-order-utils";

const ETAPA_OPTIONS = [["abiertos", "En curso"], ["todos", "Todas"], ...ETAPAS.map((e) => [e.id, e.label])];
const PAGO_OPTIONS = [
  ["todos", "Todos"],
  ["saldo", "Con saldo"],
  ["pagado", "Pagados"],
];

const matchesEtapa = (o, etapa) => etapa === "todos" || (etapa === "abiertos" ? o.etapa !== "entregado" : etapaId(o) === etapa);
const matchesPago = (o, pago) => pago === "todos" || (pago === "saldo" ? conSaldo(o) : !conSaldo(o));

/** Vista lista: tabla con filtros por etapa y por pago. */
export default function CustomOrdersTable({ encargos, etapa, onEtapaChange, pago, onPagoChange, busy, onMove }) {
  const rows = useMemo(() => (encargos ?? []).filter((o) => matchesEtapa(o, etapa) && matchesPago(o, pago)), [encargos, etapa, pago]);

  const columns = [
    {
      id: "cliente",
      header: "Cliente",
      primary: true,
      sort: cliente,
      cell: (o) => (
        <>
          <div className="adm-cell-main">{cliente(o)}</div>
          <div className="adm-cell-sub mono">{o.orderId}</div>
        </>
      ),
    },
    { id: "items", header: "Camisetas", cell: (o) => <CustomOrderItems o={o} /> },
    { id: "pedido", header: "Pedido", sort: (o) => dayjs(o.createdAt).valueOf(), cell: (o) => <span className="num">{fmtDate(o.createdAt, "DD MMM")}</span> },
    { id: "entrega", header: "Entrega", sort: (o) => dayjs(o.entregaHasta).valueOf(), cell: (o) => <DeliveryWindow o={o} /> },
    { id: "etapa", header: "Etapa", sort: (o) => etapaIndex(o.etapa), cell: (o) => etapaDe(o).label },
    { id: "total", header: "Total", align: "end", sort: (o) => o.total, cell: (o) => money(o.total) },
    { id: "saldo", header: "Saldo", align: "end", sort: (o) => Number(o.saldo) || 0, cell: (o) => <BalanceLabel o={o} /> },
    {
      id: "acciones",
      header: <span className="sr-only">Acciones</span>,
      align: "end",
      cell: (o) => (
        <span className="adm-row" style={{ justifyContent: "flex-end", gap: 4 }}>
          <StageActions o={o} busy={busy === o.orden_pk} onMove={onMove} compact />
        </span>
      ),
    },
  ];

  return (
    <DataTable
      caption="Encargos de camisetas"
      noun="encargos"
      nounOne="encargo"
      rows={rows}
      loading={!encargos}
      columns={columns}
      getRowKey={(o) => o.orden_pk}
      initialSort={{ id: "entrega", dir: "ascending" }}
      searchText={texto}
      searchPlaceholder="Buscar por cliente, orden, camiseta o dorsal"
      filters={
        <>
          <FilterSelect label="Etapa" value={etapa} onChange={onEtapaChange} options={ETAPA_OPTIONS} />
          <FilterSelect label="Pago" value={pago} onChange={onPagoChange} options={PAGO_OPTIONS} />
        </>
      }
    />
  );
}
