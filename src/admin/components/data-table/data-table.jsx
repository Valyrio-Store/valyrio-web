import { useId } from "react";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import TableToolbar from "./table-toolbar";
import TablePager from "./table-pager";
import { useTableState } from "./use-table-state";
import { rangeLabel } from "./table-utils";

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
  const { q, setQ, sort, toggleSort, size, setSize, setPage, pages, current, slice, from, to, total } = useTableState({
    rows,
    columns,
    searchText,
    query,
    onQueryChange,
    initialSort,
    pageSizes,
  });

  return (
    <div className="adm-panel">
      {(searchText || filters || toolbarEnd) && (
        <TableToolbar noun={noun} searchable={Boolean(searchText)} query={q} onQueryChange={setQ} placeholder={searchPlaceholder} filters={filters} end={toolbarEnd} />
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

      <TablePager
        label={rangeLabel({ loading, total, from, to, noun, nounOne })}
        size={size}
        pageSizes={pageSizes}
        onSizeChange={setSize}
        current={current}
        pages={pages}
        onPageChange={setPage}
      />
    </div>
  );
}
