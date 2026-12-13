import styles from "./account.module.css";

/** Seguimiento animado: nodos unidos por una línea dorada que se llena hasta el paso actual. */
export function OrderTracker({ steps, step }) {
  const last = steps.length - 1;
  const progress = steps.length > 1 ? (Math.max(step, 0) / (steps.length - 1)) * 100 : 0;
  return (
    <ol
      className={styles.track}
      style={{ "--progress": `${progress}%` }}
      aria-label={`Seguimiento: paso ${step + 1} de ${steps.length}, ${steps[step]}`}
    >
      <span className={styles.trackRail} aria-hidden="true">
        <span className={styles.trackFill} />
      </span>
      {steps.map((s, i) => {
        const reached = i <= step;
        const current = i === step;
        return (
          <li
            key={s}
            className={`${styles.trackStep} ${reached ? styles.reached : ""}`}
            style={{ "--i": i }}
            aria-current={current ? "step" : undefined}
          >
            <span className={styles.node}>
              {reached && (!current || i === last) ? (
                <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <polyline points="3.5,8.5 6.5,11.5 12.5,4.5" />
                </svg>
              ) : (
                <span className={styles.nodeNum}>{i + 1}</span>
              )}
              {current && i !== last && (
                <>
                  <span className={styles.pulse} aria-hidden="true" />
                  <span className={styles.orbit} aria-hidden="true">
                    <span className={styles.orbitDot} />
                  </span>
                </>
              )}
            </span>
            <span className={styles.trackLabel}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}
