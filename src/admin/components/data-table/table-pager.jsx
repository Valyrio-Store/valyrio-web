import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { pageList } from "./table-utils";

/** Pie de la tabla: contador, filas por página y números de página. */
export default function TablePager({ label, size, pageSizes, onSizeChange, current, pages, onPageChange }) {
  return (
    <div className="adm-pager">
      <span className="num" role="status">
        {label}
      </span>
      <div className="adm-row" style={{ gap: "1rem" }}>
        <label className="adm-field">
          Filas
          <select className="adm-select" value={size} onChange={(e) => onSizeChange(Number(e.target.value))}>
            {pageSizes.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <nav className="adm-pager__pages" aria-label="Paginación">
          <button type="button" onClick={() => onPageChange(current - 1)} disabled={current === 0} aria-label="Página anterior">
            <ChevronLeftRoundedIcon fontSize="small" />
          </button>
          {pageList(current, pages).map((p) =>
            typeof p === "string" ? (
              <span key={p} aria-hidden="true" className="faint">
                …
              </span>
            ) : (
              <button key={p} type="button" aria-current={p === current ? "page" : undefined} onClick={() => onPageChange(p)} aria-label={`Página ${p + 1}`}>
                {p + 1}
              </button>
            )
          )}
          <button type="button" onClick={() => onPageChange(current + 1)} disabled={current >= pages - 1} aria-label="Página siguiente">
            <ChevronRightRoundedIcon fontSize="small" />
          </button>
        </nav>
      </div>
    </div>
  );
}
