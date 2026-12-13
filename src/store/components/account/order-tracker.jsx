import styles from "./account.module.css";

/** Motorizado ilustrado (mira a la derecha): ruedas que giran, cuerpo que rebota y líneas de velocidad. */
function Rider({ arrived }) {
  return (
    <svg className={styles.riderSvg} viewBox="0 0 72 48" aria-hidden="true" focusable="false">
      <g className={styles.speed}>
        <line x1="2" y1="22" x2="12" y2="22" />
        <line x1="0" y1="29" x2="9" y2="29" />
        <line x1="4" y1="36" x2="11" y2="36" />
      </g>
      <g className={arrived ? undefined : styles.bob}>
        {/* caja de reparto */}
        <rect x="9" y="7" width="17" height="15" rx="2.5" className={styles.rBox} />
        <rect x="9" y="12" width="17" height="3" className={styles.rBoxStripe} />
        {/* cuerpo de la moto */}
        <path d="M20 26 Q22 21 30 21 H46 Q52 21 54 26 L56 32 H18 Z" className={styles.rBody} />
        <path d="M50 21 L54 14" className={styles.rFork} />
        <path d="M51 13 H58" className={styles.rFork} />
        {/* piernas y brazos */}
        <path d="M32 21 L38 30 L45 30" className={styles.rLimb} />
        <path d="M34 13 L43 14 L53 14" className={styles.rLimb} />
        {/* torso, cabeza y casco */}
        <path d="M30 22 Q31 13 36 11 L39 12 Q40 18 38 22 Z" className={styles.rShirt} />
        <circle cx="39" cy="7" r="5.2" className={styles.rHelmet} />
        <path d="M40 5.4 H45.5 V8.6 H40 Z" className={styles.rVisor} />
        {/* faro */}
        <circle cx="59" cy="21" r="2.4" className={styles.rLight} />
      </g>
      {/* ruedas */}
      <g className={`${styles.wheel} ${arrived ? styles.still : ""}`} style={{ transformOrigin: "16px 38px" }}>
        <circle cx="16" cy="38" r="8" className={styles.rTire} />
        <circle cx="16" cy="38" r="3.2" className={styles.rHub} />
        <line x1="16" y1="31" x2="16" y2="45" className={styles.rSpoke} />
        <line x1="9" y1="38" x2="23" y2="38" className={styles.rSpoke} />
      </g>
      <g className={`${styles.wheel} ${arrived ? styles.still : ""}`} style={{ transformOrigin: "56px 38px" }}>
        <circle cx="56" cy="38" r="8" className={styles.rTire} />
        <circle cx="56" cy="38" r="3.2" className={styles.rHub} />
        <line x1="56" y1="31" x2="56" y2="45" className={styles.rSpoke} />
        <line x1="49" y1="38" x2="63" y2="38" className={styles.rSpoke} />
      </g>
    </svg>
  );
}

/** Seguimiento animado: un motorizado recorre las pelotitas hasta el paso actual. */
export function OrderTracker({ steps, step }) {
  const last = steps.length - 1;
  const arrived = step === last;
  const progress = last > 0 ? (Math.max(step, 0) / last) * 100 : 0;
  return (
    <ol
      className={styles.track}
      style={{ "--progress": `${progress}%`, "--n": steps.length }}
      aria-label={`Seguimiento: paso ${step + 1} de ${steps.length}, ${steps[step]}`}
    >
      <span className={styles.trackRail} aria-hidden="true">
        <span className={styles.trackFill} />
      </span>
      <span className={styles.riderLane} aria-hidden="true">
        <span className={`${styles.rider} ${arrived ? styles.riderArrived : ""}`}>
          <Rider arrived={arrived} />
          {arrived && <span className={styles.delivered}>✓</span>}
        </span>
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
              {current && i !== last && <span className={styles.pulse} aria-hidden="true" />}
            </span>
            <span className={styles.trackLabel}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}
