import styles from "./account.module.css";

/** Línea de seguimiento con los pasos del pedido; marca los alcanzados y el actual. */
export function OrderTracker({ steps, step }) {
  return (
    <ol className={styles.track} aria-label={`Seguimiento: paso ${step + 1} de ${steps.length}, ${steps[step]}`}>
      {steps.map((s, i) => (
        <li key={s} className={i <= step ? styles.reached : undefined} aria-current={i === step ? "step" : undefined}>
          {s}
        </li>
      ))}
    </ol>
  );
}
