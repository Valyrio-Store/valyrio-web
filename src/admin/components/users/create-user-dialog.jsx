import { useEffect, useRef, useState } from "react";
import { Dialog, DialogActions, DialogContent } from "@mui/material";
import { toast } from "sonner";
import { createUser } from "../../../api/users";
import { defaultAvatar } from "../../../lib/default-avatar";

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

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth aria-label="Nueva cuenta">
      <form onSubmit={submit}>
        <DialogContent className="adm-portal" sx={{ display: "grid", gap: 1.5, p: 3 }}>
          <h2>Nueva cuenta</h2>
          <div className="adm-field" style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <img src={preview || defaultAvatar(values.role === "admin" ? 1 : 3)} alt="" width={56} height={56} style={{ borderRadius: "50%", objectFit: "cover" }} />
            <div style={{ display: "grid", gap: 4, justifyItems: "start" }}>
              <span>Foto (opcional)</span>
              <input ref={input} type="file" accept={PHOTO_TYPES.join(",")} hidden onChange={pickPhoto} />
              <span style={{ display: "flex", gap: 8 }}>
                <button type="button" className="adm-btn" onClick={() => input.current?.click()}>{values.imagen ? "Cambiar" : "Elegir foto"}</button>
                {values.imagen && <button type="button" className="adm-btn" onClick={() => setValues((v) => ({ ...v, imagen: null }))}>Quitar</button>}
              </span>
            </div>
          </div>
          <label className="adm-field">
            Rol
            <select className="adm-input" value={values.role} onChange={set("role")}>
              <option value="courier">Motorizado</option>
              <option value="admin">Administrador</option>
            </select>
          </label>
          <label className="adm-field">Nombres<input className="adm-input" required value={values.nombres} onChange={set("nombres")} /></label>
          <label className="adm-field">Apellidos<input className="adm-input" required value={values.apellidos} onChange={set("apellidos")} /></label>
          <label className="adm-field">Correo<input className="adm-input" type="email" required value={values.correo} onChange={set("correo")} /></label>
          <label className="adm-field">Teléfono<input className="adm-input" type="tel" value={values.telefono} onChange={set("telefono")} /></label>
          <label className="adm-field">
            Contraseña temporal (mínimo 8 caracteres)
            <input className="adm-input" type="password" required minLength={8} autoComplete="new-password" value={values.contrasena} onChange={set("contrasena")} />
          </label>
        </DialogContent>
        <DialogActions className="adm-portal" sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <button type="button" className="adm-btn" onClick={onClose}>Cancelar</button>
          <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>Crear cuenta</button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
