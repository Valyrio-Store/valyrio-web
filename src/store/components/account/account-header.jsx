import { Skeleton } from "../ui/skeleton";
import styles from "./account.module.css";

/** Saludo, correo y cerrar sesión (o su skeleton mientras carga el perfil). */
export function AccountHeader({ profile, onLogout }) {
  return (
    <header className={styles.head}>
      <p className="eyebrow">Mi cuenta</p>
      {profile ? (
        <>
          <h1>Hola, {profile.persona.nombres.split(" ")[0]}</h1>
          <p className={styles.mail}>
            {profile.correo}
            <span aria-hidden="true"> · </span>
            <button type="button" className={styles.textBtn} onClick={onLogout}>
              Cerrar sesión
            </button>
          </p>
        </>
      ) : (
        <div className={styles.headSk} aria-busy="true" aria-label="Cargando tu cuenta">
          <Skeleton width={260} height={48} />
          <Skeleton width={200} height={14} />
        </div>
      )}
    </header>
  );
}
