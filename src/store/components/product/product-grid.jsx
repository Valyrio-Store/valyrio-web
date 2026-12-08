import { Skeleton } from "../ui/skeleton";
import { ProductCard } from "./product-card";
import styles from "./product-grid.module.css";

export function ProductGrid({ products, loading, skeletonCount = 8, priorityCount = 0, columns = 4 }) {
  if (loading) {
    return (
      <div className={styles.grid} style={{ "--cols": columns }} aria-busy="true" aria-label="Cargando productos">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <div key={i} className={styles.sk}>
            <Skeleton height="auto" radius="var(--radius)" style={{ aspectRatio: "4 / 5" }} />
            <Skeleton width="60%" />
            <Skeleton width="30%" height={12} />
          </div>
        ))}
      </div>
    );
  }
  return (
    <ul role="list" className={styles.grid} style={{ "--cols": columns }}>
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < priorityCount} />
        </li>
      ))}
    </ul>
  );
}
