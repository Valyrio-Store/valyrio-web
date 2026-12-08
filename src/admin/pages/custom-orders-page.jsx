import { useEffect, useMemo, useState } from "react";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import UndoRoundedIcon from "@mui/icons-material/UndoRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import { getEncargos, updateEncargo } from "../../api/orders";
import { personalizacionLabel } from "../../store/lib/custom-order";
import { ConfirmDialog, PageHeader, Stat, Stats, Status } from "../components/ui";
import DataTable, { FilterSelect, Segmented } from "../components/data-table";
import { ETAPAS, etapaIndex, fmtDate, money } from "../lib";
import { CountMoney, CountUp } from "../components/count-up";

const ACCION = { produccion: "A producción", listo: "Marcar listo" };
const cliente = (o) => (o.usuario?.persona ? `${o.usuario.persona.nombres} ${o.usuario.persona.apellidos}` : o.payerName);
const atrasado = (o) => o.etapa !== "entregado" && o.entregaHasta && dayjs(o.entregaHasta).isBefore(dayjs(), "day");
const etapaDe = (o) => ETAPAS[etapaIndex(o.etapa)];
const texto = (o) => [cliente(o), o.orderId, ...o.ordenItem.map((i) => `${i.producto.nombre} ${i.personalizacion?.nombre ?? ""} ${i.personalizacion?.numero ?? ""}`)].join(" ");

function Items({ o }) {
  return o.ordenItem.map((it) => (
    <div key={it.orden_item_pk} style={{ marginBlockStart: 4 }}>
      <div>{it.producto.nombre}</div>
      <div className="adm-cell-sub">
        Talla {it.talla?.nombre}
        {personalizacionLabel(it.personalizacion) && ` · ${personalizacionLabel(it.personalizacion)}`}
      </div>
    </div>
  ));
}

function Entrega({ o }) {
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

function Actions({ o, busy, onMove, compact }) {
  const i = etapaIndex(o.etapa);
  const next = ETAPAS[i + 1];
  const prev = ETAPAS[i - 1];
  return (
    <>
      {prev && (
        <button type="button" className="adm-icon-btn" disabled={busy} onClick={() => onMove(o, prev)} title={`Regresar a "${prev.label}"`} aria-label={`Regresar a ${prev.label}`}>
          <UndoRoundedIcon />
        </button>
      )}
      {next && (
        <button
          type="button"
          className={`adm-btn adm-btn--sm${next.id === "entregado" ? " adm-btn--primary" : ""}`}
          disabled={busy}
          onClick={() => onMove(o, next)}
          style={compact ? undefined : { flex: 1 }}
        >
          {next.id === "entregado" ? (Number(o.saldo) > 0 ? "Cobrar y entregar" : "Entregar") : ACCION[next.id]}
          <ArrowForwardRoundedIcon />
        </button>
      )}
    </>
  );
}

export default function CustomOrdersPage() {
  const [encargos, setEncargos] = useState(null);
  const [error, setError] = useState(null);
  const [vista, setVista] = useState("tablero");
  const [q, setQ] = useState("");
  const [etapa, setEtapa] = useState("abiertos");
  const [pago, setPago] = useState("todos");
  const [busy, setBusy] = useState(null);
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    getEncargos()
      .then((r) => setEncargos(r.ordenes))
      .catch((e) => {
        setError(e.message);
        setEncargos([]);
      });
  }, []);

  const kpi = useMemo(() => {
    const abiertos = (encargos ?? []).filter((o) => o.etapa !== "entregado");
    return {
      abiertos: abiertos.length,
      atrasados: abiertos.filter(atrasado).length,
      semana: abiertos.filter((o) => o.entregaHasta && dayjs(o.entregaHasta).isBefore(dayjs().add(7, "day"))).length,
      saldo: abiertos.reduce((s, o) => s + Number(o.saldo || 0), 0),
    };
  }, [encargos]);

  const listRows = useMemo(
    () =>
      (encargos ?? []).filter(
        (o) =>
          (etapa === "todos" || (etapa === "abiertos" ? o.etapa !== "entregado" : (o.etapa ?? "confirmado") === etapa)) &&
          (pago === "todos" || (pago === "saldo" ? Number(o.saldo) > 0 : !(Number(o.saldo) > 0)))
      ),
    [encargos, etapa, pago]
  );
  const boardRows = useMemo(() => {
    const term = q.trim().toLocaleLowerCase("es");
    return (encargos ?? []).filter((o) => !term || texto(o).toLocaleLowerCase("es").includes(term));
  }, [encargos, q]);

  const move = async (o, to) => {
    setBusy(o.orden_pk);
    try {
      const cobrar = to.id === "entregado" && Number(o.saldo) > 0;
      const updated = await updateEncargo(o.orden_pk, { etapa: to.id, saldoPagado: cobrar });
      setEncargos((list) => list.map((x) => (x.orden_pk === o.orden_pk ? updated : x)));
      toast.success(cobrar ? `Saldo de ${money(o.saldo)} cobrado. Encargo entregado.` : `Movido a "${to.label}"`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(null);
      setConfirm(null);
    }
  };
  const requestMove = (o, to) => (to.id === "entregado" ? setConfirm({ o, to }) : move(o, to));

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
    { id: "items", header: "Camisetas", cell: (o) => <Items o={o} /> },
    { id: "pedido", header: "Pedido", sort: (o) => dayjs(o.createdAt).valueOf(), cell: (o) => <span className="num">{fmtDate(o.createdAt, "DD MMM")}</span> },
    { id: "entrega", header: "Entrega", sort: (o) => dayjs(o.entregaHasta).valueOf(), cell: (o) => <Entrega o={o} /> },
    { id: "etapa", header: "Etapa", sort: (o) => etapaIndex(o.etapa), cell: (o) => etapaDe(o).label },
    { id: "total", header: "Total", align: "end", sort: (o) => o.total, cell: (o) => money(o.total) },
    {
      id: "saldo",
      header: "Saldo",
      align: "end",
      sort: (o) => Number(o.saldo) || 0,
      cell: (o) => (Number(o.saldo) > 0 ? <span style={{ color: "var(--a-warn)" }}>{money(o.saldo)}</span> : <span className="faint">Pagado</span>),
    },
    {
      id: "acciones",
      header: <span className="sr-only">Acciones</span>,
      align: "end",
      cell: (o) => (
        <span className="adm-row" style={{ justifyContent: "flex-end", gap: 4 }}>
          <Actions o={o} busy={busy === o.orden_pk} onMove={requestMove} compact />
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Encargos"
        subtitle="Camisetas por encargo, desde la confirmación hasta la entrega, con el saldo pendiente."
        actions={
          <Segmented
            label="Vista"
            value={vista}
            onChange={setVista}
            options={[
              ["tablero", "Tablero"],
              ["lista", "Lista"],
            ]}
          />
        }
      />

      {error && (
        <p className="adm-panel adm-panel__body muted" style={{ marginBlockEnd: "1.25rem" }}>
          {error}. Esta vista funciona con los datos de prueba (VITE_USE_MOCK).
        </p>
      )}

      <Stats label="Resumen de encargos">
        <Stat label="Saldo por cobrar" loading={!encargos} value={<CountMoney value={kpi.saldo} />} hint="Se cobra al entregar" />
        <Stat label="En curso" loading={!encargos} value={kpi.abiertos} />
        <Stat label="Entregan esta semana" loading={!encargos} value={kpi.semana} />
        <Stat
          label="Atrasados"
          loading={!encargos}
          value={kpi.atrasados ? <span style={{ color: "var(--a-bad)" }}><CountUp value={kpi.atrasados} /></span> : 0}
          hint={kpi.atrasados ? "Avisa al cliente" : "Ninguno"}
        />
      </Stats>

      {vista === "lista" ? (
        <DataTable
          caption="Encargos de camisetas"
          noun="encargos"
          nounOne="encargo"
          rows={listRows}
          loading={!encargos}
          columns={columns}
          getRowKey={(o) => o.orden_pk}
          initialSort={{ id: "entrega", dir: "ascending" }}
          searchText={texto}
          searchPlaceholder="Buscar por cliente, orden, camiseta o dorsal"
          filters={
            <>
              <FilterSelect
                label="Etapa"
                value={etapa}
                onChange={setEtapa}
                options={[["abiertos", "En curso"], ["todos", "Todas"], ...ETAPAS.map((e) => [e.id, e.label])]}
              />
              <FilterSelect
                label="Pago"
                value={pago}
                onChange={setPago}
                options={[
                  ["todos", "Todos"],
                  ["saldo", "Con saldo"],
                  ["pagado", "Pagados"],
                ]}
              />
            </>
          }
        />
      ) : (
        <>
          <div className="adm-toolbar adm-panel" style={{ marginBlockEnd: "0.75rem" }} role="search">
            <label className="adm-search">
              <span className="sr-only">Buscar encargos</span>
              <SearchRoundedIcon aria-hidden="true" />
              <input className="adm-input" type="search" value={q} placeholder="Buscar por cliente, orden, camiseta o dorsal" onChange={(e) => setQ(e.target.value)} />
            </label>
            <span className="muted num" role="status" style={{ marginInlineStart: "auto" }}>
              <CountUp value={boardRows.length} /> encargos
            </span>
          </div>
          <div className="adm-board">
            {ETAPAS.map((e) => {
              let items = boardRows.filter((o) => (o.etapa ?? "confirmado") === e.id);
              items =
                e.id === "entregado"
                  ? [...items].sort((a, b) => dayjs(b.createdAt) - dayjs(a.createdAt)).slice(0, 8)
                  : [...items].sort((a, b) => dayjs(a.entregaHasta) - dayjs(b.entregaHasta));
              const total = boardRows.filter((o) => (o.etapa ?? "confirmado") === e.id).length;
              return (
                <section key={e.id} className="adm-col" aria-label={e.label}>
                  <header>
                    <h2>{e.label}</h2>
                    <span className="muted num">{total}</span>
                  </header>
                  <div className="adm-col__items">
                    {!encargos ? (
                      <span className="adm-skel" style={{ blockSize: 120 }} />
                    ) : items.length === 0 ? (
                      <p className="faint" style={{ margin: 0, padding: "1rem", textAlign: "center" }}>
                        Sin encargos
                      </p>
                    ) : (
                      items.map((o) => (
                        <article key={o.orden_pk} className="adm-card" data-late={atrasado(o) || undefined}>
                          <div className="adm-row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
                            <b style={{ fontWeight: 600 }}>{cliente(o)}</b>
                            <span className="num">{money(o.total)}</span>
                          </div>
                          <div className="adm-cell-sub mono">{o.orderId}</div>
                          <div style={{ marginBlockStart: 6 }}>
                            <Items o={o} />
                          </div>
                          <div className="adm-row" style={{ justifyContent: "space-between", marginBlockStart: 8, fontSize: "0.8125rem" }}>
                            <Entrega o={o} />
                            {Number(o.saldo) > 0 ? <span style={{ color: "var(--a-warn)" }}>Saldo {money(o.saldo)}</span> : <span className="faint">Pagado</span>}
                          </div>
                          {e.id !== "entregado" || etapaIndex(o.etapa) > 0 ? (
                            <div className="adm-card__foot">
                              <Actions o={o} busy={busy === o.orden_pk} onMove={requestMove} />
                            </div>
                          ) : null}
                        </article>
                      ))
                    )}
                    {e.id === "entregado" && total > 8 && (
                      <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => { setVista("lista"); setEtapa("entregado"); }}>
                        Ver los {total} en la lista
                      </button>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirm)}
        title="Entregar encargo"
        confirmLabel={confirm && Number(confirm.o.saldo) > 0 ? `Cobré ${money(confirm.o.saldo)}, entregar` : "Marcar entregado"}
        busy={Boolean(busy)}
        onClose={() => setConfirm(null)}
        onConfirm={() => move(confirm.o, confirm.to)}
      >
        {confirm &&
          (Number(confirm.o.saldo) > 0
            ? `${cliente(confirm.o)} todavía debe ${money(confirm.o.saldo)}. Confirma que cobraste el saldo antes de entregar la camiseta.`
            : `Se marcará como entregado el encargo de ${cliente(confirm.o)}.`)}
      </ConfirmDialog>
    </>
  );
}
