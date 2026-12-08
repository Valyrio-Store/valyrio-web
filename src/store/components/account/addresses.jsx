import { Skeleton } from "../ui/skeleton";
import { BRAND } from "../../../config/app";
import styles from "./account.module.css";

/** Pestaña "Direcciones": la de la casa (editable en "Mis datos") y el retiro en tienda. */
export function Addresses({ profile, onEdit }) {
  if (!profile) return <Skeleton height={140} radius="var(--radius-lg)" />;
  return (
    <ul role="list" className={styles.addresses}>
      <li className={styles.address}>
        <div>
          <h3>Casa <span className={styles.addrTag}>Predeterminada</span></h3>
          <p>
            {profile.persona.nombres} {profile.persona.apellidos}
            <br />
            {profile.persona.direccion || "Sin dirección registrada"}
            <br />
            {profile.telefono}
          </p>
        </div>
        <button type="button" className={styles.textBtn} onClick={onEdit}>
          Editar
        </button>
      </li>
      <li className={styles.address}>
        <div>
          <h3>Retiro en tienda</h3>
          <p>
            {BRAND.store}
            <br />
            {BRAND.city}
            <br />
            Lunes a sábado, 10:00 a. m. – 7:00 p. m.
          </p>
        </div>
      </li>
    </ul>
  );
}
