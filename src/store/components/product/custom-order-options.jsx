import { useId } from "react";
import { ENCARGO, VERSIONES, deliveryWindow, formatWindow } from "../../lib/custom-order";
import { formatPrice } from "../../lib/format";
import styles from "./custom-order-options.module.css";

/**
 * Personalización de una camiseta por encargo: versión, nombre y número (opcionales)
 * y el aviso de la fecha estimada de entrega. Controlado: value = { version, nombre, numero }.
 */
export function EncargoOptions({ versiones = ["aficion"], value, onChange }) {
  const id = useId();
  const set = (patch) => onChange({ ...value, ...patch });
  const llega = formatWindow(deliveryWindow());

  return (
    <>
      {versiones.length > 1 && (
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>
            Versión <span className="text-muted">· {VERSIONES[value.version]?.label}</span>
          </legend>
          <div className={styles.versions}>
            {versiones.map((v) => {
              const meta = VERSIONES[v];
              return (
                <label key={v} className={styles.version}>
                  <input type="radio" name={`${id}-version`} value={v} checked={value.version === v} onChange={() => set({ version: v })} />
                  <span>
                    <strong>{meta.label}</strong>
                    <small>{meta.hint}</small>
                  </span>
                  <span className={styles.extra}>{meta.extra ? `+ ${formatPrice(meta.extra)}` : "Incluida"}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>
          Nombre y número <span className="text-muted">· opcional, + {formatPrice(ENCARGO.nombreNumero)}</span>
        </legend>
        <div className={styles.marca}>
          <label className={styles.input}>
            <span>Nombre</span>
            <input
              type="text"
              value={value.nombre}
              maxLength={ENCARGO.nombreMax}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck="false"
              placeholder="Ej. MESSI"
              aria-describedby={`${id}-hint`}
              onChange={(e) => set({ nombre: e.target.value.toUpperCase() })}
            />
          </label>
          <label className={`${styles.input} ${styles.num}`}>
            <span>Número</span>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={value.numero}
              autoComplete="off"
              placeholder="10"
              aria-describedby={`${id}-hint`}
              onChange={(e) => set({ numero: e.target.value.replace(/\D/g, "").slice(0, 2) })}
            />
          </label>
        </div>
        <p id={`${id}-hint`} className={styles.hint}>
          Déjalos vacíos si la quieres sin estampar. Máximo {ENCARGO.nombreMax} letras y 2 dígitos.
        </p>
      </fieldset>

      <div className={styles.notice}>
        <p className={styles.noticeTitle}>Por encargo</p>
        <p>
          La pedimos para ti al confirmar tu compra y llega {llega}. Puedes pagar el {ENCARGO.anticipo * 100}% de anticipo y el
          resto al recibirla.
        </p>
      </div>
    </>
  );
}
