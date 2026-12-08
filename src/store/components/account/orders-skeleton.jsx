import { Skeleton } from "../ui/skeleton";
import styles from "./account.module.css";

export function OrdersSkeleton() {
  return (
    <ul role="list" className={styles.orders} aria-busy="true" aria-label="Cargando pedidos">
      {[0, 1, 2].map((i) => (
        <li key={i} className={styles.order}>
          <div className={styles.orderHead}>
            <Skeleton width={180} height={14} />
            <Skeleton width={70} height={14} />
          </div>
          <Skeleton width={140} height={20} />
          <Skeleton height={2} />
          <div className={styles.items}>
            <Skeleton width={56} height={70} radius="2px" />
            <Skeleton width={56} height={70} radius="2px" />
          </div>
        </li>
      ))}
    </ul>
  );
}
