import styles from "./size-picker.module.css";

/** Selector de talla accesible: radiogroup nativo, tallas agotadas deshabilitadas. */
export function SizePicker({ sizes, value, onChange, name = "talla", legend = "Talla" }) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>
        {legend}
        {value && <span className="text-muted"> · {value}</span>}
      </legend>
      <div className={styles.grid}>
        {sizes.map((s) => {
          const soldOut = Number(s.stock) <= 0;
          return (
            <label key={s.id ?? s.name} className={styles.option} data-soldout={soldOut || undefined}>
              <input
                type="radio"
                name={name}
                value={s.name}
                checked={value === s.name}
                disabled={soldOut}
                onChange={() => onChange(s.name)}
              />
              <span>{s.name}</span>
              {soldOut && <span className="visually-hidden">(agotada)</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
