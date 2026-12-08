import { useId } from "react";
import { useCart } from "../../context/cart-context";
import styles from "./gift-options.module.css";

const MAX = 160;

/** Empaque de regalo + dedicatoria (se guarda con el carrito y se pasa al checkout). */
export function GiftOptions({ compact = false }) {
  const { extras, setExtras } = useCart();
  const id = useId();
  return (
    <div className={`${styles.box} ${compact ? styles.compact : ""} ${extras.gift ? styles.on : ""}`}>
      <label className={styles.toggle} htmlFor={`${id}-gift`}>
        <span className={styles.text}>
          <strong>Es para regalo</strong>
          <small>Estuche, bolsa y tarjeta con tu dedicatoria. Sin costo.</small>
        </span>
        <input
          id={`${id}-gift`}
          type="checkbox"
          role="switch"
          checked={extras.gift}
          onChange={(e) => setExtras({ gift: e.target.checked })}
          className={styles.switch}
        />
      </label>
      {extras.gift && (
        <div className={styles.message}>
          <label htmlFor={`${id}-msg`}>Dedicatoria (la escribimos a mano)</label>
          <textarea
            id={`${id}-msg`}
            rows={compact ? 2 : 3}
            maxLength={MAX}
            value={extras.message}
            onChange={(e) => setExtras({ message: e.target.value })}
            placeholder="Para Ana: gracias por cada día. ¡Feliz aniversario!"
            aria-describedby={`${id}-count`}
          />
          <small id={`${id}-count`} className={styles.count}>
            {extras.message.length}/{MAX}
          </small>
        </div>
      )}
    </div>
  );
}
