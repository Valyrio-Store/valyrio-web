import { originFromEvent, setColorPreference, toggleColorMode, useColorMode } from "../../../lib/color-mode";
import { Icon } from "./icon";
import styles from "./color-mode-toggle.module.css";

/** Botón de ícono: alterna claro / oscuro. Muestra el modo al que vas a cambiar. */
export function ColorModeToggle({ className = "" }) {
  const { mode } = useColorMode();
  const next = mode === "dark" ? "claro" : "oscuro";
  return (
    <button
      type="button"
      className={className}
      onClick={(e) => toggleColorMode(originFromEvent(e))}
      aria-label={`Cambiar a modo ${next}`}
      title={`Modo ${next}`}
    >
      <Icon name={mode === "dark" ? "sun" : "moon"} />
    </button>
  );
}

const OPTIONS = [
  { id: "light", label: "Claro", icon: "sun" },
  { id: "dark", label: "Oscuro", icon: "moon" },
  { id: "system", label: "Sistema", icon: "monitor" },
];

/** Selector de tres opciones (claro / oscuro / sistema), para el menú móvil. */
export function ColorModeSelector({ className = "" }) {
  const { preference } = useColorMode();
  return (
    <div role="radiogroup" aria-label="Apariencia" className={`${styles.group} ${className}`}>
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={preference === o.id}
          className={styles.option}
          onClick={(e) => setColorPreference(o.id, originFromEvent(e))}
        >
          <Icon name={o.icon} size={16} />
          {o.label}
        </button>
      ))}
    </div>
  );
}
