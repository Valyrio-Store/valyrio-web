import { BRAND, USE_MOCK } from "../../../config/app";
import { formatPrice } from "../../lib/format";
import styles from "./shipping-progress.module.css";

export function ShippingProgress({ total }) {
  if (!USE_MOCK) return null;
  const goal = BRAND.freeShippingFrom;
  const pct = Math.min(100, (total / goal) * 100);
  const missing = goal - total;
  return (
    <div className={styles.wrap}>
      <p>
        {missing > 0 ? (
          <>Te faltan <strong>{formatPrice(missing)}</strong> para el envío gratis</>
        ) : (
          <><strong>¡Tienes envío gratis!</strong> 🎉</>
        )}
      </p>
      <div className={styles.track} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label="Progreso para envío gratis">
        <span style={{ transform: `scaleX(${pct / 100})` }} />
      </div>
    </div>
  );
}
