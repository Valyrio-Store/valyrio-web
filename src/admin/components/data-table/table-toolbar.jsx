import SearchRoundedIcon from "@mui/icons-material/SearchRounded";

/** Barra sobre la tabla: buscador, filtros y acciones al final. */
export default function TableToolbar({ noun, searchable, query, onQueryChange, placeholder, filters, end }) {
  return (
    <div className="adm-toolbar" role="search" aria-label={`Filtrar ${noun}`}>
      {searchable && (
        <label className="adm-search">
          <span className="sr-only">Buscar</span>
          <SearchRoundedIcon aria-hidden="true" />
          <input className="adm-input" type="search" value={query} placeholder={placeholder} onChange={(e) => onQueryChange(e.target.value)} />
        </label>
      )}
      {filters}
      {end && <div className="adm-toolbar__end">{end}</div>}
    </div>
  );
}
