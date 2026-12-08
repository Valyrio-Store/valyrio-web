import { Link } from "react-router-dom";
import { SectionHead } from "../ui/section-head";
import { ProductGrid } from "../product/product-grid";

/** Sección con encabezado, enlace "ver más" y una grilla de 4 productos (favoritos, camisetas…). */
export function ProductShelf({ id, eyebrow, title, intro, link, linkLabel, products, loading }) {
  return (
    <section className="section container" aria-labelledby={id} style={{ paddingTop: 0 }}>
      <SectionHead
        eyebrow={eyebrow}
        title={title}
        titleId={id}
        action={
          <Link to={link} className="link-underline">
            {linkLabel}
          </Link>
        }
      >
        {intro && <p className="text-muted">{intro}</p>}
      </SectionHead>
      <ProductGrid products={products} loading={loading} skeletonCount={4} />
    </section>
  );
}
