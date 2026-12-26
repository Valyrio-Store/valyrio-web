import { Icon } from "../ui/icon";
import styles from "./account.module.css";

const KEY_DIR = { ArrowRight: 1, ArrowLeft: -1 };

/**
 * Pestañas horizontales accesibles (patrón tablist de WAI-ARIA): flechas para moverse,
 * solo la pestaña activa entra en el orden de tabulación. `badges` agrega un contador por pestaña.
 */
export function AccountTabs({ tabs, active, onChange, baseId, badges = {} }) {
  const onKeyDown = (e) => {
    const i = tabs.findIndex((t) => t.id === active);
    const dir = KEY_DIR[e.key] ?? 0;
    if (!dir) return;
    e.preventDefault();
    const next = tabs[(i + dir + tabs.length) % tabs.length];
    onChange(next.id);
    document.getElementById(`${baseId}-tab-${next.id}`)?.focus();
  };

  return (
    <div role="tablist" aria-label="Secciones de la cuenta" aria-orientation="horizontal" className={styles.tabs} onKeyDown={onKeyDown}>
      {tabs.map((t) => (
        <button
          key={t.id}
          id={`${baseId}-tab-${t.id}`}
          role="tab"
          aria-selected={active === t.id}
          aria-controls={`${baseId}-panel-${t.id}`}
          tabIndex={active === t.id ? 0 : -1}
          onClick={() => onChange(t.id)}
        >
          {t.icon && <Icon name={t.icon} size={18} />}
          <span className={styles.tabLabel}>{t.label}</span>
          {badges[t.id] != null && <span className={styles.n}>{badges[t.id]}</span>}
        </button>
      ))}
    </div>
  );
}
