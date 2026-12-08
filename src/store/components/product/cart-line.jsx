import { Link } from "react-router-dom";
import { useCart } from "../../context/cart-context";
import { Icon } from "../ui/icon";
import { Price } from "../ui/price";
import { QuantityStepper } from "../ui/quantity-stepper";
import { ENCARGO, personalizacionLabel } from "../../lib/custom-order";
import styles from "./cart-line.module.css";

export function CartLine({ item, onNavigate, size = "md" }) {
  const { setQuantity, remove } = useCart();
  return (
    <li
      className={`${styles.line} ${styles[size]}`}
      // Nombre único para la View Transition al eliminar (ver base.css: .cart-line)
      style={{ viewTransitionName: `cart-line-${item.carritoItem_Id}`, viewTransitionClass: "cart-line" }}
    >
      <Link to={`/producto/${item.productoId}`} onClick={onNavigate} className={styles.thumb} tabIndex={-1} aria-hidden="true">
        <img src={item.path} alt="" width="96" height="120" loading="lazy" decoding="async" />
      </Link>
      <div className={styles.info}>
        <div className={styles.top}>
          <div>
            <Link to={`/producto/${item.productoId}`} onClick={onNavigate} className={styles.name}>
              {item.nombre}
            </Link>
            <p className={styles.meta}>
              {[item.talla, personalizacionLabel(item.personalizacion)].filter(Boolean).join(" · ")} · <Price value={item.precio} />
            </p>
            {item.encargo && (
              <p className={styles.encargo}>Por encargo · llega en {ENCARGO.diasMin}–{ENCARGO.diasMax} días</p>
            )}
          </div>
          <Price value={Number(item.precio) * item.cantidad} className={styles.subtotal} />
        </div>
        <div className={styles.bottom}>
          <QuantityStepper
            size="sm"
            value={item.cantidad}
            max={item.stock || 10}
            onChange={(n) => setQuantity(item, n)}
            label={`Cantidad de ${item.nombre}`}
          />
          <button className={styles.remove} onClick={() => remove(item)} aria-label={`Eliminar ${item.nombre} del carrito`}>
            <Icon name="trash" size={18} />
            <span>Eliminar</span>
          </button>
        </div>
      </div>
    </li>
  );
}
