import { ProductGrid } from "../product/product-grid";

/** Otros productos de la misma categoría. */
export function RelatedProducts({ products }) {
  if (products.length === 0) return null;
  return (
    <section className="section container" aria-labelledby="related-title">
      <div className="section-head">
        <h2 id="related-title">También te puede gustar</h2>
      </div>
      <ProductGrid products={products} />
    </section>
  );
}
