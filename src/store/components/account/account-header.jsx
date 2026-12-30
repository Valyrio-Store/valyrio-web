import { useRef, useState } from "react";
import { toast } from "sonner";
import { defaultAvatar } from "../../../lib/default-avatar";
import { updateProfile } from "../../../api/profile";
import { Button } from "../ui/button";
import { Icon } from "../ui/icon";
import { Skeleton } from "../ui/skeleton";
import styles from "./account.module.css";

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const PHOTO_MAX = 5 * 1024 * 1024;

/** Foto de perfil (o la inicial); la cámara abre el selector para cambiarla. */
function AvatarPicker({ profile, onChanged }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const src = profile.persona.imagenPerfil || defaultAvatar(profile.roleId);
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
    } catch (error) {
      toast.error("No se pudo cambiar la foto", { description: error?.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.avatarWrap} data-busy={busy || undefined}>
      {src ? (
        <img className={styles.avatar} src={src} alt={`Foto de ${profile.persona.nombres}`} referrerPolicy="no-referrer" />
      ) : (
        <span className={`${styles.avatar} ${styles.avatarInitial}`} aria-hidden="true">{initial}</span>
      )}
      <input ref={input} type="file" accept={PHOTO_TYPES.join(",")} hidden onChange={pick} />
      <button
        type="button"
        className={styles.avatarEdit}
        onClick={() => input.current?.click()}
        disabled={busy}
        aria-label={profile.persona.imagenPerfil ? "Cambiar foto de perfil" : "Subir foto de perfil"}
        title={src ? "Cambiar foto" : "Subir foto"}
      >
        <Icon name="camera" size={16} />
      </button>
    </div>
  );
}

/** Tarjeta de perfil: foto, saludo, correo y acciones (o su skeleton mientras carga, o el error si falla). */
export function AccountHeader({ profile, error, onRetry, onLogout, onPhotoChanged, isAdmin = false, isCourier = false }) {
  return (
    <header className={styles.head}>
      {profile ? (
        <div className={styles.profileRow}>
          <AvatarPicker profile={profile} onChanged={onPhotoChanged} />
          <div className={styles.who}>
            <p className="eyebrow">Mi cuenta</p>
            <h1>Hola, {profile.persona.nombres.split(" ")[0]}</h1>
            <p className={styles.mail}>{profile.correo}</p>
            <div className={styles.headActions}>
              {isAdmin && (
                <Button to="/admin" variant="secondary" size="sm">
                  Panel de administración
                </Button>
              )}
              {isCourier && (
                <Button to="/courier" variant="secondary" size="sm">
                  Mis entregas
                </Button>
              )}
              <Button variant="secondary" size="sm" onClick={onLogout}>
                Cerrar sesión
              </Button>
            </div>
          </div>
        </div>
      ) : error ? (
        <div role="alert">
          <p className="eyebrow">Mi cuenta</p>
          <h1>No pudimos cargar tu cuenta</h1>
          <p className={styles.mail}>{error.message}</p>
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Reintentar
          </Button>
        </div>
      ) : (
        <div className={styles.profileRow} aria-busy="true" aria-label="Cargando tu cuenta">
          <Skeleton width={104} height={104} radius="50%" />
          <div className={styles.headSk}>
            <Skeleton width={260} height={48} />
            <Skeleton width={200} height={14} />
          </div>
        </div>
      )}
    </header>
  );
}
