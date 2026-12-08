import { useEffect, useId, useMemo, useState } from "react";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";

const collator = new Intl.Collator("es", { numeric: true, sensitivity: "base" });
const compare = (a, b) =>
  typeof a === "number" && typeof b === "number" ? a - b : collator.compare(String(a ?? ""), String(b ?? ""));

/** Números de página compactos: 1 … 4 5 6 … 12 */
function pageList(page, count) {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i);
  const set = new Set([0, count - 1, page - 1, page, page + 1].filter((p) => p >= 0 && p < count));
  const sorted = [...set].sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push(`gap${p}`);
    out.push(p);
  });
  return out;
}

/**
 * Tabla de datos del admin: búsqueda, filtros, orden por columna y paginado.
 * Sigue Modern Web Guidance (responsive-table, sortable-table): <table> semántica con <caption>,
 * contenedor desplazable con role="region" y tabindex, encabezado fijo, botones de orden dentro
 * de <th> con aria-sort, y vista apilada con @container cuando el espacio es angosto.
 *
 * columns: [{ id, header, cell(row), sort?(row) → valor, align?: "end" | "center", primary? }]
 */
export default function DataTable({
  caption,
  noun = "registros",
  nounOne = "resultado",
  columns,
  rows,
  loading,
  getRowKey = (r) => r.id,
  searchText,
  searchPlaceholder = "Buscar",
  query,
  onQueryChange,
  filters,
  toolbarEnd,
  initialSort,
  pageSizes = [10, 25, 50],
  onRowClick,
  rowLabel,
  empty = "No hay resultados con estos filtros.",
}) {
  const id = useId();
  const [ownQuery, setOwnQuery] = useState("");
  const q = query ?? ownQuery;
  const setQ = onQueryChange ?? setOwnQuery;
  const [sort, setSort] = useState(initialSort ?? null);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(pageSizes[0]);

  const visible = useMemo(() => {
    let list = rows ?? [];
    const term = q.trim().toLocaleLowerCase("es");
    if (term && searchText) list = list.filter((r) => searchText(r).toLocaleLowerCase("es").includes(term));
    const col = sort && columns.find((c) => c.id === sort.id);
    if (col?.sort) {
      const f = sort.dir === "ascending" ? 1 : -1;
      list = [...list].sort((a, b) => f * compare(col.sort(a), col.sort(b)));
    }
    return list;
  }, [rows, q, sort, columns, searchText]);

  useEffect(() => setPage(0), [rows, q, size]);

  const pages = Math.max(1, Math.ceil(visible.length / size));
  const current = Math.min(page, pages - 1);
  const slice = visible.slice(current * size, current * size + size);
  const from = visible.length ? current * size + 1 : 0;
  const to = Math.min(visible.length, (current + 1) * size);

  const toggleSort = (col) =>
    setSort((s) => ({ id: col.id, dir: s?.id === col.id && s.dir === "ascending" ? "descending" : "ascending" }));

  return (
    <div className="adm-panel">
      {(searchText || filters || toolbarEnd) && (
        <div className="adm-toolbar" role="search" aria-label={`Filtrar ${noun}`}>
          {searchText && (
            <label className="adm-search">
              <span className="sr-only">Buscar</span>
              <SearchRoundedIcon aria-hidden="true" />
              <input className="adm-input" type="search" value={q} placeholder={searchPlaceholder} onChange={(e) => setQ(e.target.value)} />
            </label>
          )}
          {filters}
          {toolbarEnd && <div className="adm-toolbar__end">{toolbarEnd}</div>}
        </div>
      )}

      <div className="adm-table-wrap" role="region" aria-labelledby={`${id}-cap`} tabIndex={0}>
        <table className="adm-table">
          <caption id={`${id}-cap`}>{caption}</caption>
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.id}
                  scope="col"
                  data-align={col.align}
                  aria-sort={sort?.id === col.id ? sort.dir : undefined}
                  style={col.width ? { inlineSize: col.width } : undefined}
                >
                  {col.sort ? (
                    <button type="button" aria-description="Ordenable" onClick={() => toggleSort(col)}>
                      {col.header}
                      <ArrowUpwardRoundedIcon aria-hidden="true" />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }, (_, i) => (
                <tr key={i}>
                  {columns.map((c) => (
                    <td key={c.id}>
                      <span className="adm-skel" style={{ inlineSize: c.primary ? "70%" : "50%" }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : slice.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="adm-empty">
                  {empty}
                </td>
              </tr>
            ) : (
              slice.map((row) => (
                <tr
                  key={getRowKey(row)}
                  data-clickable={onRowClick ? "" : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  onKeyDown={onRowClick ? (e) => e.key === "Enter" && e.target === e.currentTarget && onRowClick(row) : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  aria-label={onRowClick && rowLabel ? rowLabel(row) : undefined}
                >
                  {columns.map((col) => (
                    <td key={col.id} data-align={col.align} data-label={col.primary || typeof col.header !== "string" ? undefined : col.header} data-primary={col.primary ? "" : undefined}>
                      {col.cell(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="adm-pager">
        <span className="num" role="status">
          {loading
            ? "Cargando…"
            : visible.length === 1
              ? `1 ${nounOne}`
              : visible.length
                ? `${from}–${to} de ${visible.length} ${noun}`
                : `0 ${noun}`}
        </span>
        <div className="adm-row" style={{ gap: "1rem" }}>
          <label className="adm-field">
            Filas
            <select className="adm-select" value={size} onChange={(e) => setSize(Number(e.target.value))}>
              {pageSizes.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <nav className="adm-pager__pages" aria-label="Paginación">
            <button type="button" onClick={() => setPage(current - 1)} disabled={current === 0} aria-label="Página anterior">
              <ChevronLeftRoundedIcon fontSize="small" />
            </button>
            {pageList(current, pages).map((p) =>
              typeof p === "string" ? (
                <span key={p} aria-hidden="true" className="faint">
                  …
                </span>
              ) : (
                <button key={p} type="button" aria-current={p === current ? "page" : undefined} onClick={() => setPage(p)} aria-label={`Página ${p + 1}`}>
                  {p + 1}
                </button>
              )
            )}
            <button type="button" onClick={() => setPage(current + 1)} disabled={current >= pages - 1} aria-label="Página siguiente">
              <ChevronRightRoundedIcon fontSize="small" />
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}

/** Select nativo con etiqueta, para los filtros de la barra. */
export function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="adm-field">
      <span>{label}</span>
      <select className="adm-select" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Control segmentado (Todas / Tienda / Encargo). */
export function Segmented({ label, value, onChange, options }) {
  return (
    <div className="adm-seg" role="group" aria-label={label}>
      {options.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>
          {l}
        </button>
      ))}
    </div>
  );
}
