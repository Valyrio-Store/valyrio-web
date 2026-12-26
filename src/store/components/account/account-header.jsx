import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import styles from "./account.module.css";

/** Saludo, correo y cerrar sesión (o su skeleton mientras carga el perfil, o el error si falla). */
export function AccountHeader({ profile, error, onRetry, onLogout, isAdmin = false }) {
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
      ) : error ? (
        <div role="alert">
          <h1>No pudimos cargar tu cuenta</h1>
          <p className={styles.mail}>{error.message}</p>
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Reintentar
          </Button>
        </div>
      ) : (
        <div className={styles.headSk} aria-busy="true" aria-label="Cargando tu cuenta">
          <Skeleton width={260} height={48} />
          <Skeleton width={200} height={14} />
        </div>
      )}
      {isAdmin && (
        <div style={{ marginTop: 16 }}>
          <Button to="/admin" variant="secondary" size="sm">
            Ir al panel de administración
          </Button>
        </div>
      )}
    </header>
  );
}
