import { useId, useState } from "react";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import TimerOutlinedIcon from "@mui/icons-material/TimerOutlined";
import { Panel } from "../ui";
import { avatarSrc, useProfileSettings } from "./use-profile-settings";
import "./profile-settings.css";

function Field({ label, error, children }) {
  return (
    <label className="ps-field" data-invalid={error ? "" : undefined}>
      <span>{label}</span>
      {children}
      {error && <small role="alert">{error}</small>}
    </label>
  );
}

/** Perfil del administrador: foto, datos personales, contacto y seguridad. */
const TABS = [
  ["perfil", "Perfil"],
  ["seguridad", "Seguridad"],
  ["preferencias", "Preferencias"],
  ["tienda", "Tienda"],
];

export const ProfileSettings = ({ preferences, store }) => {
  const [tab, setTab] = useState("perfil");
  const p = useProfileSettings();
  const { formData, editable } = p;
  const avatarId = useId();
  const src = avatarSrc(p.imageUrl, formData.imagen);

  return (
    <>
      <header className="ps-hero">
        <div className="ps-avatar">
          <label className="ps-avatar__pic" htmlFor={avatarId} title="Cambiar foto">
            {src ? <img src={src} alt="" /> : <span aria-hidden="true">{formData.nombres?.[0]?.toUpperCase() || "?"}</span>}
            <span className="ps-avatar__cam">
              <PhotoCameraOutlinedIcon />
            </span>
          </label>
          <input id={avatarId} ref={p.fileInputRef} type="file" accept="image/*" className="sr-only" onChange={p.handleImageChange} />
        </div>
        <div className="ps-hero__who">
          <h2>{`${formData.nombres} ${formData.apellidos}`.trim() || "Mi cuenta"}</h2>
          <p>{formData.correo}</p>
          <span className="ps-badge">{formData.rol || "—"}</span>
        </div>
        {p.selectedFile && (
          <button type="button" className="adm-btn adm-btn--primary adm-btn--sm" onClick={p.uploadImage} disabled={p.saving}>
            {p.saving ? "Guardando…" : "Guardar foto"}
          </button>
        )}
      </header>

      <div className="ps-tabs" role="tablist" aria-label="Secciones de ajustes">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className="ps-tab" onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      <div role="tabpanel" hidden={tab !== "perfil"}>
      <Panel
        title="Información personal"
        action={
          <div className="ps-actions">
            {editable && (
              <button type="button" className="adm-btn adm-btn--primary adm-btn--sm" onClick={p.save} disabled={p.saving}>
                {p.saving ? "Guardando…" : "Guardar cambios"}
              </button>
            )}
            <button type="button" className="adm-btn adm-btn--sm" onClick={p.toggleEditable} disabled={p.saving}>
              <EditOutlinedIcon /> {editable ? "Cancelar" : "Editar"}
            </button>
          </div>
        }
        style={{ marginBlockEnd: "1.25rem" }}
        aria-busy={p.loading || undefined}
      >
        {p.loading ? (
          <div aria-label="Cargando perfil">
            <span className="adm-skel" style={{ blockSize: 200 }} />
          </div>
        ) : (
          <form className="ps-form" onSubmit={p.save} noValidate>
            <div className="ps-fields">
              <Field label="Nombres" error={p.errors.nombres}>
                <input className="adm-input" value={formData.nombres} onChange={p.setField("nombres")} disabled={!editable} autoComplete="given-name" />
              </Field>
              <Field label="Apellidos" error={p.errors.apellidos}>
                <input className="adm-input" value={formData.apellidos} onChange={p.setField("apellidos")} disabled={!editable} autoComplete="family-name" />
              </Field>
              <Field label="Correo" error={p.errors.correo}>
                <input className="adm-input" type="email" value={formData.correo} onChange={p.setField("correo")} disabled={!editable} autoComplete="email" />
              </Field>
              <Field label="Teléfono" error={p.errors.telefono}>
                <input className="adm-input" type="tel" value={formData.telefono} onChange={p.setField("telefono")} disabled={!editable} autoComplete="tel" />
              </Field>
              <Field label="Dirección" error={p.errors.direccion}>
                <textarea className="adm-input ps-wide" rows={3} value={formData.direccion} onChange={p.setField("direccion")} disabled={!editable} autoComplete="street-address" />
              </Field>
              <Field label="Rol">
                <input className="adm-input" value={formData.rol} disabled />
              </Field>
            </div>
          </form>
        )}
      </Panel>

      </div>

      <div role="tabpanel" hidden={tab !== "seguridad"}>
      <Panel title="Seguridad">
        <ul className="ps-sec">
          <li>
            <span className="ps-sec__icon">
              <MarkEmailReadOutlinedIcon />
            </span>
            <div>
              <b>Contraseña</b>
              <p className="muted">Te enviamos un enlace a {formData.correo || "tu correo"} para que elijas una nueva.</p>
            </div>
            <button type="button" className="adm-btn" onClick={p.sendRecoveryEmail} disabled={p.sendingReset}>
              {p.sendingReset ? "Enviando…" : "Cambiar contraseña"}
            </button>
          </li>
          <li>
            <span className="ps-sec__icon">
              <TimerOutlinedIcon />
            </span>
            <div>
              <b>Sesión</b>
              <p className="muted">Por seguridad la sesión se cierra a los 15 minutos y hay que iniciar sesión de nuevo.</p>
            </div>
            <span className="ps-sec__tag">
              <ShieldOutlinedIcon /> Activa
            </span>
          </li>
        </ul>
      </Panel>
      </div>

      <div role="tabpanel" hidden={tab !== "preferencias"}>
        {preferences}
      </div>

      <div role="tabpanel" hidden={tab !== "tienda"}>
        {store}
      </div>
    </>
  );
};

export default ProfileSettings;
