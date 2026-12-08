import { Icon } from "./icon";
import styles from "./empty-state.module.css";

export function EmptyState({ icon = "bag", title, children, action }) {
  return (
    <div className={styles.empty}>
      <span className={styles.icon}><Icon name={icon} size={28} /></span>
      <h2>{title}</h2>
      {children && <p className="text-muted">{children}</p>}
      {action}
    </div>
  );
}
