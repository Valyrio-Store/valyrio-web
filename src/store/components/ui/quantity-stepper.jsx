import { Icon } from "./icon";
import styles from "./quantity-stepper.module.css";

export function QuantityStepper({ value, min = 1, max = 99, onChange, label = "Cantidad", size = "md", disabled }) {
  return (
    <div className={`${styles.stepper} ${styles[size]}`} role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label="Disminuir cantidad"
      >
        <Icon name="minus" size={16} />
      </button>
      <output aria-live="polite" aria-label={label}>{value}</output>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label="Aumentar cantidad"
      >
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}
