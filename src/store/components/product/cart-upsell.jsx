import { useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/cart-context";
import { useProducts } from "../../hooks/use-catalog";
import { Icon } from "../ui/icon";
import { Price } from "../ui/price";
import { Skeleton } from "../ui/skeleton";
import styles from "./cart-upsell.module.css";

/** "Complétalo con": piezas de otras colecciones, de precio accesible, que no están en el carrito. */
export function CartUpsell({ limit = 4, onNavigate, title = "Complétalo con", layout }) {
  const titleId = useId();
  const { items, add } = useCart();
  const { data: products = [], loading } = useProducts();
  const [adding, setAdding] = useState(null);

  const picks = useMemo(() => {
    const inCart = new Set(items.map((i) => String(i.productoId)));
    const cats = new Set(products.filter((p) => inCart.has(String(p.id))).map((p) => p.categoria));
    return products
      .filter((p) => !inCart.has(String(p.id)) && p.estado !== "Agotado" && p.price <= 1000)
      .sort((a, b) => Number(cats.has(a.categoria)) - Number(cats.has(b.categoria)) || Number(b.destacado) - Number(a.destacado) || a.price - b.price)
      .slice(0, limit);
  }, [items, products, limit]);

  if (!loading && picks.length === 0) return null;

  return (
    <section className={`${styles.wrap} ${layout === "row" ? styles.row : ""}`} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>{title}</h2>
      <ul role="list" className={styles.list}>
        {loading
          ? Array.from({ length: Math.min(limit, 3) }, (_, i) => (
              <li key={i} className={styles.item}>
                <Skeleton width={64} height={80} radius="var(--radius-sm)" />
                <span className={styles.info}>
                  <Skeleton width="80%" height={12} />
                  <Skeleton width="40%" height={12} />
                </span>
              </li>
            ))
          : picks.map((p) => {
              const single = p.tallas.length === 1;
              return (
                <li key={p.id} className={styles.item}>
                  <Link to={`/producto/${p.id}`} onClick={onNavigate} className={styles.thumb} tabIndex={-1} aria-hidden="true">
                    <img src={p.path} alt="" width="64" height="80" loading="lazy" decoding="async" />
                  </Link>
                  <span className={styles.info}>
                    <Link to={`/producto/${p.id}`} onClick={onNavigate} className={styles.name}>{p.name}</Link>
                    <Price value={p.price} className={styles.price} />
                  </span>
                  {single ? (
                    <button
                      type="button"
                      className={styles.add}
                      disabled={adding === p.id}
                      onClick={async () => {
                        setAdding(p.id);
                        await add({ productId: p.id, size: p.tallas[0], quantity: 1, name: p.name });
                        setAdding(null);
                      }}
                      aria-label={`Agregar ${p.name} al carrito`}
                    >
                      <Icon name="plus" size={18} />
                    </button>
                  ) : (
                    <Link to={`/producto/${p.id}`} onClick={onNavigate} className={styles.add} aria-label={`Elegir opción de ${p.name}`}>
                      <Icon name="arrowRight" size={18} />
                    </Link>
                  )}
                </li>
              );
            })}
      </ul>
    </section>
  );
}
