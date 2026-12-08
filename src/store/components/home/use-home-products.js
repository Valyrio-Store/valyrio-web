import { useMemo } from "react";
import { useProducts } from "../../hooks/use-catalog";
import { CATEGORY_META } from "../../lib/format";

const byPublishedDesc = (a, b) => new Date(b.fecha_de_publicacion) - new Date(a.fecha_de_publicacion);

/** Listas de productos que usa la portada, derivadas del catálogo. */
export function useHomeProducts() {
  const { data: products = [], loading } = useProducts();

  const bySlug = useMemo(() => Object.fromEntries(products.map((p) => [p.slug, p])), [products]);
  const featured = useMemo(() => products.filter((p) => p.destacado).slice(0, 8), [products]);
  const newest = useMemo(() => [...products].filter((p) => p.estado !== "Agotado").sort(byPublishedDesc).slice(0, 8), [products]);
  const categories = useMemo(
    () =>
      Object.entries(CATEGORY_META).map(([id, meta]) => {
        const items = products.filter((p) => p.categoria === id);
        return { id, ...meta, count: items.length, cover: (items.find((p) => p.destacado) ?? items[0])?.path };
      }),
    [products]
  );
  const jerseys = useMemo(() => products.filter((p) => p.porEncargo).sort((a, b) => Number(b.destacado) - Number(a.destacado)).slice(0, 4), [products]);

  return { loading, bySlug, featured, newest, categories, jerseys };
}
