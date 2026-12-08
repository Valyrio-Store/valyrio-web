import { Link } from "react-router-dom";
import { SectionHead } from "../ui/section-head";
import { ProductCard } from "../product/product-card";
import styles from "./new-arrivals-rail.module.css";

/** Novedades en un carrusel con scroll-snap nativo. */
export function NewArrivalsRail({ products }) {
  return (
    <section className="section" aria-labelledby="new-title">
      <div className="container">
        <SectionHead
          eyebrow="Recién llegados"
          title="Nuevos ingresos"
          titleId="new-title"
          action={
            <Link to="/shop?sort=newest" className="link-underline">
              Ver novedades
            </Link>
          }
        />
      </div>
      <ul role="list" className={styles.rail} tabIndex={0} aria-label="Carrusel de novedades, desplázate horizontalmente">
        {products.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
