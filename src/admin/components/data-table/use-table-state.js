import { useEffect, useMemo, useState } from "react";
import { compare } from "./table-utils";

/** Búsqueda, orden y paginado de la tabla. La búsqueda puede ser controlada (query / onQueryChange). */
export function useTableState({ rows, columns, searchText, query, onQueryChange, initialSort, pageSizes }) {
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

  return { q, setQ, sort, toggleSort, size, setSize, setPage, pages, current, slice, from, to, total: visible.length };
}
