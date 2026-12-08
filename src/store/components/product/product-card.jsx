import { memo } from "react";
import { Link } from "react-router-dom";
import { Badge } from "../ui/badge";
import { Price } from "../ui/price";
import { CATEGORY_LABELS } from "../../lib/format";
import styles from "./product-card.module.css";

/**
 * Tarjeta de producto. Toda la tarjeta es un único link (mejor para lectores de pantalla),
 * con la segunda imagen revelada en hover en dispositivos con puntero.
 */
export const ProductCard = memo(function ProductCard({ product, priority = false }) {
  const soldOut = product.estado === "Agotado";
  const sizes = Array.isArray(product.tallas) ? product.tallas.map((t) => t.name ?? t) : [];

  return (
    <article className={styles.card}>
      <Link to={`/producto/${product.id}`} className={styles.link}>
        <div className={styles.media}>
          <img
            src={product.path}
            alt={product.name}
            width="600"
            height="750"
            loading={priority ? "eager" : "lazy"}
            fetchpriority={priority ? "high" : undefined}
            decoding="async"
          />
          {product.hoverPath && (
            <img className={styles.hover} src={product.hoverPath} alt="" width="600" height="750" loading="lazy" decoding="async" />
          )}
          <div className={styles.badges}>
            {soldOut ? <Badge tone="dark">Agotado</Badge> : product.etiqueta && <Badge tone={product.etiqueta === "Nuevo" ? "accent" : "neutral"}>{product.etiqueta}</Badge>}
          </div>
          {!soldOut && sizes.length > 1 && (
            <p className={styles.sizes} aria-hidden="true">
              {sizes.join(" · ")}
            </p>
          )}
        </div>
        <div className={styles.body}>
          <div>
            <h3 className={styles.name}>{product.name}</h3>
            <p className={styles.cat}>{CATEGORY_LABELS[product.categoria] ?? product.categoria}</p>
          </div>
          <Price value={product.price} className={styles.price} />
        </div>
      </Link>
    </article>
  );
});
