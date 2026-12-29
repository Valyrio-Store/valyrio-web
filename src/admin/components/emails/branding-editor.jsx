import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { updateEmailBranding, uploadEmailLogo } from "../../../api/emails";
import { Panel } from "../ui";

/** Logo y datos de la tienda que aparecen en todos los correos. */
export default function BrandingEditor({ branding, onChanged }) {
  const [form, setForm] = useState({ storeName: "", tagline: "", footerNote: "" });
  const [logoUrl, setLogoUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const file = useRef(null);

  useEffect(() => {
    setForm({ storeName: branding.storeName, tagline: branding.tagline, footerNote: branding.footerNote });
    setLogoUrl(branding.logoUrl ?? "");
  }, [branding]);

  const run = async (fn, ok) => {
    setBusy(true);
    try {
      onChanged(await fn());
      toast.success(ok);
    } catch (error) {
      toast.error(error.details?.[0]?.message || error.message || "No se pudo guardar");
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    // Un campo igual al valor original se manda como null para volver a seguir la configuración de la tienda.
    const patch = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === branding.defaults[k] ? null : v]));
    return run(() => updateEmailBranding(patch), "Datos guardados");
  };

  const logoShown = branding.logoUrl;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="em-editor em-brand">
      <Panel title="Logo">
        <div className="em-logo">
          <div className="em-logo__img">
            {logoShown ? <img src={logoShown} alt="Logo actual de los correos" /> : <p style={{ color: "#a8a193", margin: 0, fontSize: "0.8125rem" }}>Se usa el logo original de Valyrio.</p>}
          </div>
          <div style={{ display: "grid", gap: "0.5rem" }}>
            <input ref={file} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => e.target.files[0] && run(() => uploadEmailLogo(e.target.files[0]), "Logo actualizado")} />
            <button type="button" className="adm-btn adm-btn--primary" disabled={busy} onClick={() => file.current.click()}>Subir logo nuevo</button>
            <button type="button" className="adm-btn adm-btn--ghost" disabled={busy || !branding.logoUrl} onClick={() => run(() => updateEmailBranding({ logoUrl: null }), "Volvimos al logo original")}>
              Volver al logo original
            </button>
          </div>
        </div>
        <label className="em-label" style={{ marginTop: "1rem" }}>
          <span>…o pega la dirección (URL) de una imagen</span>
          <span style={{ display: "flex", gap: "0.5rem" }}>
            <input className="adm-input" value={logoUrl} placeholder="https://…/logo.png" onChange={(e) => setLogoUrl(e.target.value)} />
            <button type="button" className="adm-btn" disabled={busy || !logoUrl || logoUrl === branding.logoUrl} onClick={() => run(() => updateEmailBranding({ logoUrl }), "Logo actualizado")}>Usar</button>
          </span>
          <span className="em-hint">Se ve mejor un logo claro sobre fondo transparente: la franja del correo es negra.</span>
        </label>
      </Panel>

      <Panel title="Datos de la tienda">
        <div className="em-form" style={{ padding: 0 }}>
          <label className="em-label">
            <span>Nombre de la tienda</span>
            <input aria-label="Nombre de la tienda" className="adm-input" value={form.storeName} onChange={set("storeName")} maxLength={60} />
          </label>
          <label className="em-label">
            <span>Lema</span>
            <input aria-label="Lema" className="adm-input" value={form.tagline} onChange={set("tagline")} maxLength={120} />
            <span className="em-hint">Sale en cursiva en el pie de cada correo.</span>
          </label>
          <label className="em-label">
            <span>Nota al pie</span>
            <input aria-label="Nota al pie" className="adm-input" value={form.footerNote} onChange={set("footerNote")} maxLength={200} />
          </label>
          <div className="em-actions">
            <button type="button" className="adm-btn adm-btn--primary" disabled={busy} onClick={save}>Guardar datos</button>
          </div>
        </div>
      </Panel>
    </div>
  );
}
