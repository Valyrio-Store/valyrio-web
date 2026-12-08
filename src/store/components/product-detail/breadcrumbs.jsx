import { Link } from "react-router-dom";
import { CATEGORY_LABELS } from "../../lib/format";
import styles from "./product-detail.module.css";

/** Tienda / Categoría */
export function Breadcrumbs({ product }) {
  return (
    <nav aria-label="Migas de pan" className={styles.crumbs}>
      <Link to="/shop">Tienda</Link>
      {product && (
        <>
          <span aria-hidden="true">/</span>
          <Link to={`/shop/${product.categoria}`}>{CATEGORY_LABELS[product.categoria]}</Link>
        </>
      )}
    </nav>
  );
}
