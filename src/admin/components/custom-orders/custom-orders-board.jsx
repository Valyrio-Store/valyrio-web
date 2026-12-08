import { useMemo } from "react";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import dayjs from "dayjs";
import { ETAPAS } from "../../lib/orders";
import { CountUp } from "../count-up";
import CustomOrderCard from "./custom-order-card";
import { etapaId, texto } from "./custom-order-utils";

/** Entregados que se muestran en su columna; el resto se ve en la lista. */
const DELIVERED_LIMIT = 8;

/** Ordena una columna: entregados del más reciente al más viejo; el resto por fecha de entrega. */
const sortColumn = (id, items) =>
  id === "entregado"
    ? [...items].sort((a, b) => dayjs(b.createdAt) - dayjs(a.createdAt)).slice(0, DELIVERED_LIMIT)
    : [...items].sort((a, b) => dayjs(a.entregaHasta) - dayjs(b.entregaHasta));

function BoardColumn({ etapa, rows, loading, busy, onMove, onShowAll }) {
  const all = rows.filter((o) => etapaId(o) === etapa.id);
  const items = sortColumn(etapa.id, all);
  const total = all.length;
  return (
    <section className="adm-col" aria-label={etapa.label}>
      <header>
        <h2>{etapa.label}</h2>
        <span className="muted num">{total}</span>
      </header>
      <div className="adm-col__items">
        {loading ? (
          <span className="adm-skel" style={{ blockSize: 120 }} />
        ) : items.length === 0 ? (
          <p className="faint" style={{ margin: 0, padding: "1rem", textAlign: "center" }}>
            Sin encargos
          </p>
        ) : (
          items.map((o) => <CustomOrderCard key={o.orden_pk} o={o} column={etapa.id} busy={busy === o.orden_pk} onMove={onMove} />)
        )}
        {etapa.id === "entregado" && total > DELIVERED_LIMIT && (
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={onShowAll}>
            Ver los {total} en la lista
          </button>
        )}
      </div>
    </section>
  );
}

/** Vista tablero: buscador y una columna por etapa. La búsqueda vive en la página para conservarla al cambiar de vista. */
export default function CustomOrdersBoard({ encargos, q, onQueryChange, busy, onMove, onShowDelivered }) {
  const rows = useMemo(() => {
    const term = q.trim().toLocaleLowerCase("es");
    return (encargos ?? []).filter((o) => !term || texto(o).toLocaleLowerCase("es").includes(term));
  }, [encargos, q]);

  return (
    <>
      <div className="adm-toolbar adm-panel" style={{ marginBlockEnd: "0.75rem" }} role="search">
        <label className="adm-search">
          <span className="sr-only">Buscar encargos</span>
          <SearchRoundedIcon aria-hidden="true" />
          <input className="adm-input" type="search" value={q} placeholder="Buscar por cliente, orden, camiseta o dorsal" onChange={(e) => onQueryChange(e.target.value)} />
        </label>
        <span className="muted num" role="status" style={{ marginInlineStart: "auto" }}>
          <CountUp value={rows.length} /> encargos
        </span>
      </div>
      <div className="adm-board">
        {ETAPAS.map((e) => (
          <BoardColumn key={e.id} etapa={e} rows={rows} loading={!encargos} busy={busy} onMove={onMove} onShowAll={onShowDelivered} />
        ))}
      </div>
    </>
  );
}
