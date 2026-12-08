import styles from "./Skeleton.module.css";

export function Skeleton({ width = "100%", height = 16, radius, className = "", style }) {
  return (
    <span
      aria-hidden="true"
      className={`${styles.sk} ${className}`}
      style={{ width, height, borderRadius: radius, ...style }}
    />
  );
}
