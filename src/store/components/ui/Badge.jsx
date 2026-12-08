import styles from "./Badge.module.css";

/** tone: neutral | dark | accent | success | warn | danger */
export function Badge({ tone = "neutral", children, className = "" }) {
  return <span className={`${styles.badge} ${styles[tone]} ${className}`}>{children}</span>;
}
