import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { previewEmailTemplate, resetEmailTemplate, sendTestEmail, updateEmailBranding, updateEmailTemplate, uploadEmailLogo } from "../../../api/emails";
import { makeEditable } from "./inline-editing";

const FIELDS = [
  { id: "subject", label: "Asunto", hint: "Lo que se ve en la bandeja de entrada.", rows: 1 },
  { id: "eyebrow", label: "Etiqueta pequeña", hint: "Texto corto sobre el título.", rows: 1 },
  { id: "title", label: "Título", hint: "El encabezado grande del correo.", rows: 1 },
  { id: "intro", label: "Introducción", hint: "Una línea bajo el título. Déjala vacía para ocultarla.", rows: 2 },
  { id: "message", label: "Mensaje", hint: "Deja una línea en blanco para un párrafo nuevo. **negrita** con asteriscos dobles.", rows: 5 },
  { id: "closing", label: "Cierre", hint: "Texto después del contenido del pedido o carrito. Puede quedar vacío.", rows: 3 },
  { id: "ctaLabel", label: "Texto del botón", hint: "El botón dorado del correo.", rows: 1 },
];

const toDraft = (template) => Object.fromEntries(FIELDS.map((f) => [f.id, template.copy[f.id]]));

/** Editor de un correo: textos, variables, vista previa en vivo, prueba y restauración. */
export default function EmailEditor({ template, branding, device, onDevice, onChanged, onBrandingChanged }) {
  const [draft, setDraft] = useState(() => toDraft(template));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const [previewError, setPreviewError] = useState("");
  const focused = useRef("subject");
  const inputs = useRef({});
  const frame = useRef(null);
  const logoInput = useRef(null);
  const [inlineField, setInlineField] = useState(null); // campo que se está escribiendo dentro del correo
  const [reload, setReload] = useState(0); // fuerza pedir de nuevo la vista previa (cambió el logo o un dato de la tienda)

  // Al cambiar de correo (o al guardar) el borrador vuelve a ser lo guardado.
  useEffect(() => {
    setDraft(toDraft(template));
    setErrors({});
  }, [template]);

  const dirty = useMemo(() => FIELDS.filter((f) => draft[f.id] !== template.copy[f.id]).map((f) => f.id), [draft, template]);

  // Vista previa en vivo: espera un momento tras escribir y pide el correo armado a la API.
  useEffect(() => {
    if (inlineField) return undefined; // mientras escribe dentro del correo no se recarga: perdería el cursor
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const result = await previewEmailTemplate(template.key, draft);
        if (cancelled) return;
        setPreview({ ...result, raw: { ...draft, tagline: branding.tagline, footerNote: branding.footerNote } });
        setPreviewError("");
      } catch (error) {
        if (!cancelled) setPreviewError(error.details?.[0]?.message || error.message);
      }
    }, 450);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- branding solo se lee para guardarlo junto a la vista; sus cambios ya disparan `reload`
  }, [draft, template.key, inlineField, reload]);

  const set = (id) => (e) => setDraft((d) => ({ ...d, [id]: e.target.value }));

  const saveBrandField = useCallback(
    async (id, value) => {
      try {
        // Igual al valor original → null: sigue la configuración de la tienda.
        const next = value.trim() === "" || value === branding.defaults[id] ? null : value;
        onBrandingChanged(await updateEmailBranding({ [id]: next }));
        toast.success("Guardado para todos los correos");
      } catch (error) {
        toast.error(error.details?.[0]?.message || error.message || "No se pudo guardar");
      } finally {
        setInlineField(null);
        setReload((n) => n + 1);
      }
    },
    [branding, onBrandingChanged],
  );

  const uploadLogo = async (file) => {
    try {
      onBrandingChanged(await uploadEmailLogo(file));
      toast.success("Logo actualizado en todos los correos");
      setReload((n) => n + 1);
    } catch (error) {
      toast.error(error.details?.[0]?.message || error.message || "No se pudo subir el logo");
    }
  };

  // Mensajes de la vista editable (clic en un texto o en el logo del correo).
  useEffect(() => {
    const onMessage = (e) => {
      const m = e.data;
      if (!m || m.source !== "email-editor" || e.source !== frame.current?.contentWindow) return;
      const isBrand = m.field === "tagline" || m.field === "footerNote";
      if (m.type === "logo") logoInput.current?.click();
      else if (m.type === "start") setInlineField(m.field);
      else if (m.type === "input" && !isBrand) setDraft((d) => ({ ...d, [m.field]: m.value }));
      else if (m.type === "end") {
        if (!isBrand) setDraft((d) => ({ ...d, [m.field]: m.value }));
        setInlineField(null);
      } else if (m.type === "commit") {
        if (isBrand) saveBrandField(m.field, m.value);
        else {
          setDraft((d) => ({ ...d, [m.field]: m.value }));
          setInlineField(null);
        }
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [saveBrandField]);

  // El HTML editable solo cambia cuando llega una vista previa nueva: si cambiara con cada letra el iframe se recargaría y perdería el cursor.
  const editableHtml = useMemo(() => (preview ? makeEditable(preview.html, preview.raw) : ""), [preview]);

  const insertVariable = (name) => {
    if (inlineField) {
      frame.current?.contentWindow?.postMessage({ type: "insert", text: `{{${name}}}` }, "*");
      return;
    }
    const id = focused.current;
    const el = inputs.current[id];
    const token = `{{${name}}}`;
    const start = el?.selectionStart ?? draft[id].length;
    const end = el?.selectionEnd ?? start;
    setDraft((d) => ({ ...d, [id]: d[id].slice(0, start) + token + d[id].slice(end) }));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const fieldErrors = (error) =>
    Object.fromEntries((error.details ?? []).map((d) => [d.field, d.message]));

  const save = async () => {
    setBusy(true);
    setErrors({});
    try {
      // Un campo igual al texto original se manda como null: así sigue recibiendo las mejoras que lleguen con la API.
      const copy = Object.fromEntries(dirty.map((id) => [id, draft[id] === template.defaults[id] ? null : draft[id]]));
      onChanged(await updateEmailTemplate(template.key, { copy }));
      toast.success("Correo guardado");
    } catch (error) {
      setErrors(fieldErrors(error));
      toast.error(error.message || "No se pudo guardar");
    } finally {
      setBusy(false);
    }
  };

  const toggle = async () => {
    setBusy(true);
    try {
      onChanged(await updateEmailTemplate(template.key, { enabled: !template.enabled }));
      toast.success(template.enabled ? "Correo desactivado: ya no se envía" : "Correo activado");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    if (!window.confirm("¿Restaurar este correo al texto original? Perderás tus cambios.")) return;
    setBusy(true);
    try {
      onChanged(await resetEmailTemplate(template.key));
      toast.success("Correo restaurado");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const test = async () => {
    setBusy(true);
    try {
      const { sentTo } = await sendTestEmail(template.key, draft);
      toast.success(`Enviamos una prueba a ${sentTo}`);
    } catch (error) {
      toast.error(error.details?.[0]?.message || error.message);
    } finally {
      setBusy(false);
    }
  };

  const restoreField = useCallback((id) => setDraft((d) => ({ ...d, [id]: template.defaults[id] })), [template]);

  const hiddenFields = FIELDS.filter((f) => ["intro", "message", "closing"].includes(f.id) && draft[f.id].trim() === "");

  return (
    <>
      <section className="em-stage" aria-label={`Vista previa: ${template.name}`}>
        <div className="em-stage__bar">
          <p className="em-hint">
            <b>Haz clic en cualquier texto del correo para cambiarlo</b>, o en el logo para subir otro.
          </p>
          <div className="adm-seg" role="group" aria-label="Tamaño de la vista previa">
            <button type="button" aria-pressed={device === "desktop"} onClick={() => onDevice("desktop")}>Escritorio</button>
            <button type="button" aria-pressed={device === "mobile"} onClick={() => onDevice("mobile")}>Móvil</button>
          </div>
        </div>
        <div className="em-preview" data-device={device}>
          <input ref={logoInput} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => { const f = e.target.files[0]; e.target.value = ""; if (f) uploadLogo(f); }} />
          {preview ? (
            /* allow-scripts sin allow-same-origin: el script solo edita textos y no toca la sesión del panel */
            <iframe ref={frame} title={`Vista previa editable: ${template.name}`} srcDoc={editableHtml} sandbox="allow-scripts" />
          ) : (
            <span className="adm-skel" style={{ blockSize: "100%", display: "block" }} />
          )}
        </div>
        <p className="em-hint em-stage__foot">
          Con datos de ejemplo (Ana, VAL-000123…): los de verdad los pone la tienda al enviarlo. El lema y la nota al pie cambian en todos los correos y se guardan al instante.
        </p>
      </section>

      <aside className="em-side" aria-label="Ajustes del correo">
        <header className="em-side__head">
          <h2>{template.name}</h2>
          <p className="em-hint">
            <b>Cuándo se envía:</b> {template.trigger}
          </p>
        </header>

        <div className="em-side__row">
          <span>Correo activo</span>
          {template.canDisable ? (
            <div className="adm-seg" role="group" aria-label="Correo activo">
              <button type="button" aria-pressed={template.enabled} onClick={() => !template.enabled && toggle()} disabled={busy}>Sí</button>
              <button type="button" aria-pressed={!template.enabled} onClick={() => template.enabled && toggle()} disabled={busy}>No</button>
            </div>
          ) : (
            <span className="em-hint">Siempre se envía</span>
          )}
        </div>

        <div className="em-label">
          <div className="em-label__top">
            <label htmlFor="em-subject-inline">Asunto</label>
            {draft.subject !== template.defaults.subject && (
              <button type="button" className="em-link" onClick={() => restoreField("subject")}>Usar original</button>
            )}
          </div>
          <input
            id="em-subject-inline"
            className="adm-input"
            ref={(el) => (inputs.current.subject = el)}
            value={draft.subject}
            onFocus={() => (focused.current = "subject")}
            onChange={set("subject")}
          />
          {preview && <span className="em-hint">Se verá: {preview.subject}</span>}
          {errors.subject && <span className="em-error" role="alert">{errors.subject}</span>}
        </div>

        <div className="em-side__block">
          <p className="em-side__label">Datos automáticos</p>
          <div className="em-vars" aria-label="Variables disponibles">
            {template.variables.map((v) => (
              <button key={v.name} type="button" className="em-var" title={`${v.description}. Ej.: ${v.example}`} onMouseDown={(e) => e.preventDefault()} onClick={() => insertVariable(v.name)}>
                {`{{${v.name}}}`}
              </button>
            ))}
          </div>
          <span className="em-hint">Clic para insertarlo donde estás escribiendo.</span>
        </div>

        {hiddenFields.length > 0 && (
          <div className="em-side__block">
            <p className="em-side__label">Textos opcionales</p>
            <div className="em-vars">
              {hiddenFields.map((f) => (
                <button key={f.id} type="button" className="em-var" onClick={() => setDraft((d) => ({ ...d, [f.id]: "Escribe aquí tu texto" }))}>
                  + {f.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {Object.entries(errors).filter(([id]) => id !== "subject").map(([id, msg]) => (
          <span key={id} className="em-error" role="alert">{FIELDS.find((f) => f.id === id)?.label ?? id}: {msg}</span>
        ))}
        {previewError && <p className="em-error" role="alert" style={{ margin: 0 }}>{previewError}</p>}

        <div className="em-side__actions">
          <button type="button" className="adm-btn adm-btn--primary" onClick={save} disabled={busy || dirty.length === 0}>
            Guardar cambios
          </button>
          <button type="button" className="adm-btn" onClick={test} disabled={busy}>
            Enviarme una prueba
          </button>
          <button type="button" className="adm-btn adm-btn--ghost" onClick={restore} disabled={busy || template.customized.length === 0}>
            Restaurar original
          </button>
          {dirty.length > 0 && <span className="em-hint" role="status">Tienes cambios sin guardar</span>}
        </div>

        <details className="em-details">
          <summary>Ver todos los campos en formulario</summary>
          <div className="em-form" style={{ padding: "0.5rem 0 0" }}>
            {FIELDS.filter((f) => f.id !== "subject").map((f) => (
              <div key={f.id} className="em-label">
                <div className="em-label__top">
                  <label htmlFor={`em-${f.id}`}>{f.label}</label>
                  {draft[f.id] !== template.defaults[f.id] && (
                    <button type="button" className="em-link" onClick={() => restoreField(f.id)}>
                      Usar original
                    </button>
                  )}
                </div>
                {f.rows === 1 ? (
                  <input id={`em-${f.id}`} className="adm-input" ref={(el) => (inputs.current[f.id] = el)} value={draft[f.id]} onFocus={() => (focused.current = f.id)} onChange={set(f.id)} />
                ) : (
                  <textarea id={`em-${f.id}`} className="adm-input" rows={f.rows} ref={(el) => (inputs.current[f.id] = el)} value={draft[f.id]} onFocus={() => (focused.current = f.id)} onChange={set(f.id)} />
                )}
                <span className="em-hint">{f.hint}</span>
              </div>
            ))}
          </div>
        </details>
      </aside>
    </>
  );
}
