import { useMemo } from "react";
import { useProducts } from "../../hooks/use-catalog";
import { CATEGORY_META } from "../../lib/format";

const byPublishedDesc = (a, b) => new Date(b.fecha_de_publicacion) - new Date(a.fecha_de_publicacion);

/** Listas de productos que usa la portada, derivadas del catálogo. */
export function useHomeProducts() {
  const { data: products = [], loading } = useProducts();

  const bySlug = useMemo(() => Object.fromEntries(products.map((p) => [p.slug, p])), [products]);
  const newest = useMemo(() => [...products].filter((p) => p.estado !== "Agotado").sort(byPublishedDesc).slice(0, 8), [products]);
  // La API aún no marca destacados: sin ninguno, "Los favoritos" muestra lo más reciente.
  const featured = useMemo(() => {
    const marked = products.filter((p) => p.destacado).slice(0, 8);
    return marked.length ? marked : newest;
  }, [products, newest]);
  /** Productos por slug para las fotos fijas de la portada; si no existen, los más recientes con foto. */
  const pick = useMemo(
    () => (slugs) => {
      const found = slugs.map((s) => bySlug[s]);
      if (found.every(Boolean)) return found;
      return newest.filter((p) => p.path).slice(0, slugs.length);
    },
    [bySlug, newest]
  );
  const categories = useMemo(
    () =>
      Object.entries(CATEGORY_META).map(([id, meta]) => {
        const items = products.filter((p) => p.categoria === id);
        return { id, ...meta, count: items.length, cover: (items.find((p) => p.destacado) ?? items[0])?.path };
      }),
    [products]
  );
  const jerseys = useMemo(() => products.filter((p) => p.porEncargo).sort((a, b) => Number(b.destacado) - Number(a.destacado)).slice(0, 4), [products]);

  return { loading, bySlug, pick, featured, newest, categories, jerseys };
}
