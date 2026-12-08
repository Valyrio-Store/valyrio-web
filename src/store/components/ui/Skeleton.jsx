import styles from "./Skeleton.module.css";

/** Bloque de carga. tone="dark" para usarlo sobre fondos negros. Las líneas finas (≤ 20px) son píldoras. */
export function Skeleton({ width = "100%", height = 16, radius, tone, className = "", style }) {
  return (
    <span
      aria-hidden="true"
      className={`${styles.sk} ${tone === "dark" ? styles.dark : ""} ${className}`}
      style={{ width, height, borderRadius: radius ?? (typeof height === "number" && height <= 20 ? "var(--radius-pill)" : undefined), ...style }}
    />
  );
}
