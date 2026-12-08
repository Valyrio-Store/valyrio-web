import { Link } from "react-router-dom";
import { Price } from "../ui/price";
import { personalizacionLabel } from "../../lib/custom-order";
import styles from "./account.module.css";

/** Miniaturas de los productos del pedido, con talla, personalización y precio. */
export function OrderItems({ items }) {
  return (
    <ul role="list" className={styles.items} aria-label="Productos del pedido">
      {items.map((it) => (
        <li key={it.orden_item_pk}>
          <Link to={`/product/${it.producto_fk}`} className={styles.item}>
            <img src={it.producto.path} alt="" width="56" height="70" loading="lazy" decoding="async" />
            <span>
              {it.producto.nombre}
              <small>
                {[it.talla?.nombre, personalizacionLabel(it.personalizacion)].filter(Boolean).join(" · ")} · {it.cantidad} ×{" "}
                <Price value={it.precio_unitario_usd} />
              </small>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
