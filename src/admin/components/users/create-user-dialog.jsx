import { useEffect, useRef, useState } from "react";
import { Dialog } from "@mui/material";
import { toast } from "sonner";
import { createUser } from "../../../api/users";
import { defaultAvatar } from "../../../lib/default-avatar";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import { LIMITS, PASSWORD_HINT, compact, emailError, nameError, passwordError, phoneError } from "../../../lib/validators";
import styles from "./create-user-dialog.module.css";

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const PHOTO_MAX = 5 * 1024 * 1024;

const EMPTY = { nombres: "", apellidos: "", correo: "", telefono: "", contrasena: "", role: "courier", imagen: null };

/** Campo con etiqueta arriba, ayuda y mensaje de error. */
function Field({ label, error, hint, full, children }) {
  return (
    <label className={`${styles.field} ${full ? styles.full : ""}`} data-invalid={error ? true : undefined}>
      <span>{label}</span>
      {children}
      {error ? <small className={styles.error} role="alert">{error}</small> : hint && <small className={styles.hint}>{hint}</small>}
    </label>
  );
}

/** Alta de cuentas internas: administradores y motorizados (solo las crea un administrador). */
export default function CreateUserDialog({ open, onClose, onCreated }) {
  const [values, setValues] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };
  const check = (v) =>
    compact({
      nombres: nameError(v.nombres, "El nombre"),
      apellidos: nameError(v.apellidos, "El apellido"),
      correo: emailError(v.correo),
      telefono: phoneError(v.telefono),
      contrasena: passwordError(v.contrasena),
    });
  const blur = (k) => () => setErrors((x) => ({ ...x, [k]: check(values)[k] ?? "" }));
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
    const errs = check(values);
    setErrors(errs);
    if (Object.keys(errs).length) return toast.error("Revisa los campos marcados");
    setBusy(true);
    try {
      await createUser(values);
      toast.success(values.role === "admin" ? "Administrador creado" : "Motorizado creado");
      setValues(EMPTY);
      setErrors({});
      onCreated?.();
      onClose();
    } catch (error) {
      toast.error(error.details?.[0]?.message || error.message || "No se pudo crear la cuenta");
    } finally {
      setBusy(false);
    }
  };

  const isAdminRole = values.role === "admin";
  const roleLabel = isAdminRole ? "Administrador" : "Motorizado";
  const fullName = `${values.nombres} ${values.apellidos}`.trim();
  const roleOption = (role, title) => (
    <button type="button" aria-pressed={values.role === role} onClick={() => setValues((v) => ({ ...v, role }))}>
      {title}
    </button>
  );
  return (
    <Dialog open={open} onClose={onClose} maxWidth={false} aria-label="Nueva cuenta" PaperProps={{ className: styles.paper, sx: { borderRadius: "20px" } }}>
      <form onSubmit={submit} noValidate className={styles.layout}>
        <aside className={styles.preview} aria-label="Vista previa de la cuenta">
          <div className={styles.avatarWrap}>
            <img src={preview || defaultAvatar(isAdminRole ? 1 : 3)} alt="" />
            <input ref={input} type="file" accept={PHOTO_TYPES.join(",")} hidden onChange={pickPhoto} />
            <button type="button" className={styles.cam} onClick={() => input.current?.click()} aria-label={values.imagen ? "Cambiar foto" : "Elegir foto"}>
              <PhotoCameraIcon />
            </button>
          </div>
          <div className={styles.pvText}>
            <b className={fullName ? undefined : styles.placeholder}>{fullName || "Nombre y apellido"}</b>
            <span className={values.correo ? undefined : styles.placeholder}>{values.correo || "correo@ejemplo.com"}</span>
          </div>
          <span className={styles.badge}>{roleLabel}</span>
          <p className={styles.avatarNote}>
            {values.imagen ? (
              <>
                {values.imagen.name} · <button type="button" className={styles.linkBtn} onClick={() => setValues((v) => ({ ...v, imagen: null }))}>Quitar</button>
              </>
            ) : (
              "La foto es opcional; sin ella se usa una genérica."
            )}
          </p>
        </aside>

        <div className={styles.main}>
          <div className={styles.head}>
            <h2>Nueva cuenta</h2>
            <p>Suma a alguien al equipo de la tienda.</p>
          </div>
          <div className={styles.body}>
            <div className={styles.roleField}>
              <span id="role-label">Rol</span>
              <div className={styles.seg} role="group" aria-labelledby="role-label">
                {roleOption("courier", "Motorizado")}
                {roleOption("admin", "Administrador")}
              </div>
              <small className={styles.hint}>{isAdminRole ? "Gestiona catálogo, pedidos y usuarios." : "Entrega pedidos y actualiza su estado."}</small>
            </div>

            <div className={styles.grid}>
              <Field label="Nombres" error={errors.nombres}><input className="adm-input" autoComplete="off" maxLength={LIMITS.name} value={values.nombres} onChange={set("nombres")} onBlur={blur("nombres")} aria-invalid={Boolean(errors.nombres)} /></Field>
              <Field label="Apellidos" error={errors.apellidos}><input className="adm-input" autoComplete="off" maxLength={LIMITS.name} value={values.apellidos} onChange={set("apellidos")} onBlur={blur("apellidos")} aria-invalid={Boolean(errors.apellidos)} /></Field>
              <Field label="Correo" error={errors.correo} full><input className="adm-input" type="email" autoComplete="off" maxLength={LIMITS.email} value={values.correo} onChange={set("correo")} onBlur={blur("correo")} aria-invalid={Boolean(errors.correo)} /></Field>
              <Field label="Teléfono (opcional)" error={errors.telefono}><input className="adm-input" type="tel" inputMode="tel" autoComplete="off" placeholder="8888 1234" maxLength={LIMITS.phone} value={values.telefono} onChange={set("telefono")} onBlur={blur("telefono")} aria-invalid={Boolean(errors.telefono)} /></Field>
              <Field label="Contraseña temporal" error={errors.contrasena} hint={PASSWORD_HINT}>
                <input className="adm-input" type="password" autoComplete="new-password" maxLength={LIMITS.passwordMax} value={values.contrasena} onChange={set("contrasena")} onBlur={blur("contrasena")} aria-invalid={Boolean(errors.contrasena)} />
              </Field>
            </div>
          </div>
          <div className={`adm-portal ${styles.actions}`}>
            <button type="button" className="adm-btn" onClick={onClose}>Cancelar</button>
            <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>{busy ? "Creando…" : "Crear cuenta"}</button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
