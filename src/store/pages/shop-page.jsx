import { useDeferredValue, useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useProducts } from "../hooks/use-catalog";
import { useDocumentTitle } from "../hooks/use-document-title";
import { ProductGrid } from "../components/product/product-grid";
import { EmptyState } from "../components/ui/empty-state";
import { Button } from "../components/ui/button";
import { Icon } from "../components/ui/icon";
import { CATEGORY_LABELS, CATEGORY_META, variantLabel } from "../lib/format";
import { ENCARGO } from "../lib/custom-order";
import { LogoMark } from "../components/layout/logo";
import styles from "./shop-page.module.css";

const SORTS = {
  destacados: { label: "Destacados", fn: (a, b) => Number(b.destacado) - Number(a.destacado) },
  nuevo: { label: "Más nuevos", fn: (a, b) => new Date(b.fecha_de_publicacion) - new Date(a.fecha_de_publicacion) },
  "precio-asc": { label: "Precio: menor a mayor", fn: (a, b) => a.price - b.price },
  "precio-desc": { label: "Precio: mayor a menor", fn: (a, b) => b.price - a.price },
};
const normalize = (s = "") => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Catálogo con filtros guardados en la URL (compartibles y con historial del navegador). */
export default function ShopPage() {
  const { categoria } = useParams();
  const [params, setParams] = useSearchParams();
  const { data: products = [], loading, error, reload } = useProducts();

  const q = params.get("q") ?? "";
  const deferredQ = useDeferredValue(q);
  const orden = SORTS[params.get("orden")] ? params.get("orden") : "destacados";
  const tallaParam = params.get("talla");
  const tallas = useMemo(() => tallaParam?.split(",").filter(Boolean) ?? [], [tallaParam]);
  const soloDisponibles = params.get("disponible") === "1";

  const title = categoria ? CATEGORY_LABELS[categoria] ?? "Tienda" : q ? `Resultados para “${q}”` : "Toda la tienda";
  useDocumentTitle(categoria ? CATEGORY_LABELS[categoria] : "Tienda");

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === null || value === "" || (Array.isArray(value) && value.length === 0)) next.delete(key);
    else next.set(key, Array.isArray(value) ? value.join(",") : value);
    setParams(next, { replace: true });
  };

  const toggleSize = (s) => update("talla", tallas.includes(s) ? tallas.filter((t) => t !== s) : [...tallas, s]);

  const filtered = useMemo(() => {
    const term = normalize(deferredQ.trim());
    return products
      .filter((p) => !categoria || p.categoria === categoria)
      .filter((p) => !term || normalize(`${p.name} ${p.description}`).includes(term))
      .filter((p) => tallas.length === 0 || p.tallas.some((t) => tallas.includes(t)))
      .filter((p) => !soloDisponibles || p.estado !== "Agotado")
      .sort(SORTS[orden].fn);
  }, [products, categoria, deferredQ, tallas, soloDisponibles, orden]);

  const availableSizes = useMemo(() => {
    if (!categoria) return [];
    const set = new Set(products.filter((p) => p.categoria === categoria).flatMap((p) => p.tallas));
    set.delete("Única");
    return [...set];
  }, [products, categoria]);

  const hasFilters = q || tallas.length || soloDisponibles;
  const encargo = Boolean(CATEGORY_META[categoria]?.encargo);

  return (
    <div className="container">
      <header className={`${styles.head} ${encargo ? styles.headStore : ""}`}>
        {encargo && <LogoMark size={148} className={styles.storeMark} />}
        <nav aria-label="Migas de pan" className={styles.crumbs}>
          <ol role="list">
            <li><Link to="/">Inicio</Link></li>
            <li><Link to="/tienda" aria-current={!categoria ? "page" : undefined}>Tienda</Link></li>
            {categoria && <li aria-current="page">{CATEGORY_LABELS[categoria]}</li>}
          </ol>
        </nav>
        {encargo && <p className={`eyebrow ${styles.storeEyebrow}`}>Valyrio Store</p>}
        <h1>{title}</h1>
        {encargo && (
          <p className={styles.intro}>
            Camisetas de clubes y selecciones por encargo. Eliges talla, versión y, si quieres, nombre y número; llegan en{" "}
            {ENCARGO.diasMin}–{ENCARGO.diasMax} días y puedes pagar el {ENCARGO.anticipo * 100}% de anticipo.
          </p>
        )}
        <p className="text-muted" aria-live="polite">
          {loading ? "Cargando productos…" : `${filtered.length} ${filtered.length === 1 ? "producto" : "productos"}`}
        </p>
      </header>

      <div className={styles.toolbar}>
        <nav aria-label="Categorías" className={styles.chips}>
          <Link to={{ pathname: "/tienda", search: params.toString() }} state={{ keepScroll: true }} className={styles.chip} aria-current={!categoria ? "page" : undefined}>
            Todo
          </Link>
          {Object.entries(CATEGORY_LABELS).map(([id, label]) => (
            <Link key={id} to={{ pathname: `/tienda/${id}`, search: params.toString() }} state={{ keepScroll: true }} className={styles.chip} aria-current={categoria === id ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>

        <div className={styles.controls}>
          <label className={styles.search}>
            <Icon name="search" size={18} />
            <span className="visually-hidden">Buscar en la tienda</span>
            <input type="search" placeholder="Buscar…" value={q} onChange={(e) => update("q", e.target.value)} />
          </label>
          <label className={styles.select}>
            <span className="visually-hidden">Ordenar por</span>
            <select value={orden} onChange={(e) => update("orden", e.target.value === "destacados" ? null : e.target.value)}>
              {Object.entries(SORTS).map(([k, s]) => (
                <option key={k} value={k}>{s.label}</option>
              ))}
            </select>
            <Icon name="chevronDown" size={16} />
          </label>
        </div>
      </div>

      <div className={styles.filters} role="group" aria-label="Filtros">
        {availableSizes.length > 1 && (
          <span className={styles.filterLabel}><Icon name="filter" size={16} /> {variantLabel(categoria)}</span>
        )}
        {availableSizes.length > 1 && availableSizes.map((s) => (
          <button key={s} type="button" className={styles.size} aria-pressed={tallas.includes(s)} onClick={() => toggleSize(s)}>
            {s}
          </button>
        ))}
        <label className={styles.toggle}>
          <input type="checkbox" checked={soloDisponibles} onChange={(e) => update("disponible", e.target.checked ? "1" : null)} />
          <span aria-hidden="true" />
          Solo disponibles
        </label>
        {hasFilters ? (
          <button type="button" className={styles.clear} onClick={() => setParams({}, { replace: true })}>
            Limpiar filtros
          </button>
        ) : null}
      </div>

      <section aria-label="Productos" className={styles.results}>
        {error ? (
          <EmptyState icon="refresh" title="No pudimos cargar la tienda" action={<Button onClick={reload}>Reintentar</Button>}>
            Revisa tu conexión e inténtalo de nuevo.
          </EmptyState>
        ) : !loading && filtered.length === 0 ? (
          <EmptyState icon="search" title="Nada por aquí" action={<Button variant="secondary" onClick={() => setParams({})}>Ver todo</Button>}>
            Ningún producto coincide con esos filtros. Prueba con otra opción o búsqueda.
          </EmptyState>
        ) : (
          // Al cambiar de categoría solo se renueva la grilla, con una entrada suave.
          <div key={categoria ?? "todo"} className={styles.swap}>
            <ProductGrid products={filtered} loading={loading} priorityCount={4} />
          </div>
        )}
      </section>
    </div>
  );
}
