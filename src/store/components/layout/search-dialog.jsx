import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDialog } from "../../hooks/use-dialog";
import { useProducts } from "../../hooks/use-catalog";
import { Icon } from "../ui/icon";
import { Price } from "../ui/price";
import { CATEGORY_LABELS } from "../../lib/format";
import { Skeleton } from "../ui/skeleton";
import styles from "./search-dialog.module.css";

const normalize = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function SearchDialog({ open, onClose }) {
  const dialog = useDialog(open, onClose);
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const { data: products = [], loading } = useProducts();

  const results = useMemo(() => {
    const term = normalize(q.trim());
    if (!term) return [];
    return products.filter((p) => normalize(`${p.name} ${p.description} ${CATEGORY_LABELS[p.categoria] ?? ""} ${p.categoria}`).includes(term)).slice(0, 6);
  }, [q, products]);

  const submit = (e) => {
    e.preventDefault();
    onClose();
    navigate(`/tienda?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <dialog {...dialog} className={styles.dialog} aria-label="Buscar">
      <form role="search" onSubmit={submit} className={styles.form}>
        <Icon name="search" />
        <label htmlFor="site-search" className="visually-hidden">Buscar productos</label>
        <input
          id="site-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar lentes, anillos, perfumes…"
          autoComplete="off"
          autoFocus
        />
        <button type="button" onClick={onClose} aria-label="Cerrar búsqueda" className={styles.close}>
          <Icon name="close" />
        </button>
      </form>
      <div className={styles.results} aria-live="polite">
        {q && loading && (
          <ul role="list" aria-busy="true" aria-label="Buscando">
            {[0, 1, 2].map((i) => (
              <li key={i} className={styles.item}>
                <Skeleton width={56} height={56} radius="var(--radius-sm)" />
                <span style={{ display: "grid", gap: 6 }}>
                  <Skeleton width={180} height={14} />
                  <Skeleton width={80} height={12} />
                </span>
              </li>
            ))}
          </ul>
        )}
        {q && !loading && results.length === 0 && <p className="text-muted">Sin resultados para “{q}”.</p>}
        {results.length > 0 && (
          <ul role="list">
            {results.map((p) => (
              <li key={p.id}>
                <Link to={`/producto/${p.id}`} onClick={onClose} className={styles.item}>
                  <img src={p.path} alt="" width="56" height="56" loading="lazy" />
                  <span>
                    <strong>{p.name}</strong>
                    <small className="text-muted">{CATEGORY_LABELS[p.categoria] ?? p.categoria}</small>
                  </span>
                  <Price value={p.price} />
                </Link>
              </li>
            ))}
          </ul>
        )}
        {!q && (
          <div className={styles.suggest}>
            <span className="eyebrow">Populares</span>
            {["Camiseta", "Lentes", "Anillo", "Reloj", "Perfume"].map((s) => (
              <button key={s} type="button" onClick={() => setQ(s)}>{s}</button>
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}
