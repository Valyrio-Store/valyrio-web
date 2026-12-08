import { MARQUEE } from "./home-content";
import styles from "./marquee.module.css";

/** Cinta con las ventajas de la tienda, desplazándose en bucle. */
export function Marquee() {
  return (
    <div className={styles.marquee} aria-label={MARQUEE.join(", ")}>
      <div className={styles.track} aria-hidden="true">
        {[0, 1].map((k) => (
          <span key={k}>
            {MARQUEE.map((m) => (
              <span key={m}>
                {m} <span className={styles.star}>✦</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
