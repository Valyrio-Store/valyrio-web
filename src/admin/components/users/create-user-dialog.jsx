import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent } from "@mui/material";
import { toast } from "sonner";
import { createUser } from "../../../api/users";
import { defaultAvatar } from "../../../lib/default-avatar";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import styles from "./create-user-dialog.module.css";

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const PHOTO_MAX = 5 * 1024 * 1024;

const EMPTY = { nombres: "", apellidos: "", correo: "", telefono: "", contrasena: "", role: "courier", imagen: null };

/** Alta de cuentas internas: administradores y motorizados (solo las crea un administrador). */
export default function CreateUserDialog({ open, onClose, onCreated }) {
  const [values, setValues] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const input = useRef(null);
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (!values.imagen) return setPreview(null);
    const url = URL.createObjectURL(values.imagen);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [values.imagen]);

  const pickPhoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) return toast.error("Usa una imagen JPG, PNG, WebP o GIF");
    if (file.size > PHOTO_MAX) return toast.error("La imagen pesa más de 5 MB");
    setValues((v) => ({ ...v, imagen: file }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await createUser(values);
      toast.success(values.role === "admin" ? "Administrador creado" : "Motorizado creado");
      setValues(EMPTY);
      onCreated?.();
      onClose();
    } catch (error) {
      toast.error(error.details?.[0]?.message || error.message || "No se pudo crear la cuenta");
    } finally {
      setBusy(false);
    }
  };

  const isAdminRole = values.role === "admin";
  const roleCard = (role, title, text) => (
    <button type="button" className={styles.roleCard} aria-pressed={values.role === role} onClick={() => setValues((v) => ({ ...v, role }))}>
      <img src={defaultAvatar(role === "admin" ? 1 : 3)} alt="" />
      <b>{title}</b>
      <span>{text}</span>
    </button>
  );
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth aria-label="Nueva cuenta" PaperProps={{ className: styles.paper, sx: { borderRadius: "20px" } }}>
      <form onSubmit={submit}>
        <DialogContent className={`adm-portal ${styles.form}`} sx={{ p: 3.5 }}>
          <div className={styles.head}>
            <span className={styles.eyebrow}>Equipo Valyrio</span>
            <h2>Nueva cuenta</h2>
            <p>Suma a alguien al equipo de la tienda.</p>
          </div>

          <div className={styles.avatarBox}>
            <div className={styles.avatarWrap}>
              <img src={preview || defaultAvatar(isAdminRole ? 1 : 3)} alt="" />
              <input ref={input} type="file" accept={PHOTO_TYPES.join(",")} hidden onChange={pickPhoto} />
              <button type="button" className={styles.cam} onClick={() => input.current?.click()} aria-label={values.imagen ? "Cambiar foto" : "Elegir foto"}>
                <PhotoCameraIcon />
              </button>
            </div>
            <p className={styles.avatarNote}>
              {values.imagen ? values.imagen.name : "Foto opcional; sin ella se usa una genérica."}
              {values.imagen && <> · <button type="button" className={styles.linkBtn} onClick={() => setValues((v) => ({ ...v, imagen: null }))}>Quitar</button></>}
            </p>
          </div>

          <div className={styles.roles} role="group" aria-label="Rol">
            {roleCard("courier", "Motorizado", "Entrega pedidos y actualiza su estado.")}
            {roleCard("admin", "Administrador", "Gestiona catálogo, pedidos y usuarios.")}
          </div>

          <div className={styles.grid}>
            <label className={styles.field}><span>Nombres</span><input className="adm-input" required autoComplete="off" value={values.nombres} onChange={set("nombres")} /></label>
            <label className={styles.field}><span>Apellidos</span><input className="adm-input" required autoComplete="off" value={values.apellidos} onChange={set("apellidos")} /></label>
            <label className={styles.field}><span>Correo</span><input className="adm-input" type="email" required autoComplete="off" value={values.correo} onChange={set("correo")} /></label>
            <label className={styles.field}><span>Teléfono</span><input className="adm-input" type="tel" autoComplete="off" value={values.telefono} onChange={set("telefono")} /></label>
            <label className={`${styles.field} ${styles.full}`}>
              <span>Contraseña temporal</span>
              <input className="adm-input" type="password" required minLength={8} autoComplete="new-password" value={values.contrasena} onChange={set("contrasena")} />
              <small className={styles.hint}>Mínimo 8 caracteres. La persona podrá cambiarla después.</small>
            </label>
          </div>

          <div className={`adm-portal ${styles.actions}`}>
            <button type="button" className="adm-btn" onClick={onClose}>Cancelar</button>
            <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>{busy ? "Creando…" : "Crear cuenta"}</button>
          </div>
        </DialogContent>
      </form>
    </Dialog>
  );
}
