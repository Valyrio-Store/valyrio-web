import { Skeleton } from "../ui/skeleton";
import styles from "./product-detail.module.css";

export function ProductInfoSkeleton() {
  return (
    <div className={styles.skInfo} aria-busy="true" aria-label="Cargando producto">
      <Skeleton height={44} width="75%" />
      <Skeleton height={24} width="28%" />
      <Skeleton height={14} />
      <Skeleton height={14} width="90%" />
      <Skeleton height={14} width="60%" />
      <div className={styles.skRow}>
        <Skeleton height={44} width={110} radius="var(--radius-pill)" />
        <Skeleton height={44} width={110} radius="var(--radius-pill)" />
      </div>
      <div className={styles.skRow}>
        <Skeleton height={52} width={130} radius="var(--radius-pill)" />
        <Skeleton height={52} radius="var(--radius-pill)" style={{ flex: 1 }} />
      </div>
      <Skeleton height={14} width="70%" />
      <Skeleton height={14} width="55%" />
    </div>
  );
}
