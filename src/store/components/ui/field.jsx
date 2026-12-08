import { useId } from "react";
import styles from "./field.module.css";

/**
 * Campo de formulario con label asociado, hint y mensaje de error accesible.
 * `end`: elemento opcional dentro del campo, a la derecha (por ejemplo, mostrar/ocultar contraseña).
 */
export function Field({ label, hint, error, as = "input", end, className = "", children, ...props }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(" ") || undefined;
  const Control = as;
  const control = children ?? (
    <Control id={id} className={styles.control} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...props} />
  );
  return (
    <div className={`${styles.field} ${className}`} data-invalid={error ? true : undefined}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      {end ? (
        <div className={styles.withEnd}>
          {control}
          <span className={styles.end}>{end}</span>
        </div>
      ) : (
        control
      )}
      {hint && !error && <p id={`${id}-hint`} className={styles.hint}>{hint}</p>}
      {error && <p id={`${id}-err`} className={styles.error} role="alert">{error}</p>}
    </div>
  );
}
