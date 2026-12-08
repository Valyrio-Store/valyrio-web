import styles from "./checkout.module.css";

/** Opciones de radio con título y ayuda (forma de pago, plan del encargo). */
export function RadioCards({ name, options, value, onChange, label }) {
  return (
    <div className={styles.payments} role={label ? "radiogroup" : undefined} aria-label={label}>
      {options.map((o) => (
        <label key={o.id} className={styles.payment}>
          <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={onChange} />
          <span>
            <strong>{o.label}</strong>
            <small>{o.hint}</small>
          </span>
        </label>
      ))}
    </div>
  );
}
