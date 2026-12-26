import { useRef, useState } from "react";
import { toast } from "react-toastify";
import { updateProfile } from "../../../api/profile";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import styles from "./account.module.css";

/** Saludo, correo y cerrar sesión (o su skeleton mientras carga el perfil, o el error si falla). */
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const PHOTO_MAX = 5 * 1024 * 1024;

/** Foto de perfil (o la inicial) con la opción de cambiarla. */
function AvatarPicker({ profile, onChanged }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const src = profile.persona.imagenPerfil;
  const initial = (profile.persona.nombres || profile.correo || "?").trim().charAt(0).toUpperCase();

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) return toast.error("Usa una imagen JPG, PNG, WebP o GIF");
    if (file.size > PHOTO_MAX) return toast.error("La imagen pesa más de 5 MB");
    setBusy(true);
    try {
      await updateProfile({ imagen: file });
      toast.success("Foto actualizada");
      onChanged?.();
    } catch {
      toast.error("No se pudo cambiar la foto");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.avatarBox}>
      {src ? (
        <img className={styles.avatar} src={src} alt={`Foto de ${profile.persona.nombres}`} referrerPolicy="no-referrer" />
      ) : (
        <span className={`${styles.avatar} ${styles.avatarInitial}`} aria-hidden="true">{initial}</span>
      )}
      <input ref={input} type="file" accept={PHOTO_TYPES.join(",")} hidden onChange={pick} />
      <button type="button" className={styles.textBtn} onClick={() => input.current?.click()} disabled={busy}>
        {busy ? "Subiendo…" : src ? "Cambiar foto" : "Subir foto"}
      </button>
    </div>
  );
}

export function AccountHeader({ profile, error, onRetry, onLogout, onPhotoChanged, isAdmin = false }) {
  return (
    <header className={styles.head}>
      <p className="eyebrow">Mi cuenta</p>
      {profile ? (
        <>
          <AvatarPicker profile={profile} onChanged={onPhotoChanged} />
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
