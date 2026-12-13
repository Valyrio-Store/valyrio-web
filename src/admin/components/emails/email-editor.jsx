import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { previewEmailTemplate, resetEmailTemplate, sendTestEmail, updateEmailTemplate } from "../../../api/emails";
import { Panel } from "../ui";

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
export default function EmailEditor({ template, onChanged }) {
  const [draft, setDraft] = useState(() => toDraft(template));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const [previewError, setPreviewError] = useState("");
  const focused = useRef("subject");
  const inputs = useRef({});

  // Al cambiar de correo (o al guardar) el borrador vuelve a ser lo guardado.
  useEffect(() => {
    setDraft(toDraft(template));
    setErrors({});
  }, [template]);

  const dirty = useMemo(() => FIELDS.filter((f) => draft[f.id] !== template.copy[f.id]).map((f) => f.id), [draft, template]);

  // Vista previa en vivo: espera un momento tras escribir y pide el correo armado a la API.
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const result = await previewEmailTemplate(template.key, draft);
        if (cancelled) return;
        setPreview(result);
        setPreviewError("");
      } catch (error) {
        if (!cancelled) setPreviewError(error.details?.[0]?.message || error.message);
      }
    }, 450);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [draft, template.key]);

  const set = (id) => (e) => setDraft((d) => ({ ...d, [id]: e.target.value }));

  const insertVariable = (name) => {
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

  return (
    <div className="em-editor">
      <Panel
        title={template.name}
        action={
          template.canDisable ? (
            <button type="button" className="adm-btn adm-btn--sm" onClick={toggle} disabled={busy}>
              {template.enabled ? "Desactivar correo" : "Activar correo"}
            </button>
          ) : (
            <span className="em-hint">Siempre se envía</span>
          )
        }
      >
        <p className="em-hint" style={{ margin: 0 }}>
          <b>Cuándo se envía:</b> {template.trigger} {!template.enabled && <b>(Ahora está desactivado.)</b>}
        </p>
      </Panel>

      <Panel title="Textos">
        <div className="em-form" style={{ padding: 0 }}>
          <div className="em-vars" aria-label="Variables disponibles">
            <span className="em-hint">Insertar dato automático:</span>
            {template.variables.map((v) => (
              <button key={v.name} type="button" className="em-var" title={`${v.description}. Ej.: ${v.example}`} onClick={() => insertVariable(v.name)}>
                {`{{${v.name}}}`}
              </button>
            ))}
          </div>

          {FIELDS.map((f) => (
            <div key={f.id} className="em-label">
              <div className="em-label__top">
                <label htmlFor={`em-${f.id}`}>{f.label}</label>
                {draft[f.id] !== template.defaults[f.id] && (
                  <button type="button" className="em-link" onClick={() => restoreField(f.id)}>
                    Usar texto original
                  </button>
                )}
              </div>
              {f.rows === 1 ? (
                <input
                  id={`em-${f.id}`}
                  className="adm-input"
                  ref={(el) => (inputs.current[f.id] = el)}
                  value={draft[f.id]}
                  onFocus={() => (focused.current = f.id)}
                  onChange={set(f.id)}
                />
              ) : (
                <textarea
                  id={`em-${f.id}`}
                  className="adm-input"
                  rows={f.rows}
                  ref={(el) => (inputs.current[f.id] = el)}
                  value={draft[f.id]}
                  onFocus={() => (focused.current = f.id)}
                  onChange={set(f.id)}
                />
              )}
              <span className="em-hint">{f.hint}</span>
              {errors[f.id] && <span className="em-error" role="alert">{errors[f.id]}</span>}
            </div>
          ))}

          <div className="em-actions">
            <button type="button" className="adm-btn adm-btn--primary" onClick={save} disabled={busy || dirty.length === 0}>
              Guardar cambios
            </button>
            <button type="button" className="adm-btn" onClick={test} disabled={busy}>
              Enviarme una prueba
            </button>
            <button type="button" className="adm-btn adm-btn--ghost" onClick={restore} disabled={busy || template.customized.length === 0}>
              Restaurar original
            </button>
          </div>
        </div>
      </Panel>

      <Panel title="Así se ve" flush>
        {previewError && <p className="em-error" role="alert" style={{ padding: "0.75rem" }}>{previewError}</p>}
        {preview && <div className="em-subject"><b>Asunto:</b> {preview.subject}</div>}
        <div className="em-preview">
          {/* sandbox vacío: el HTML del correo no ejecuta nada ni navega */}
          <iframe title={`Vista previa: ${template.name}`} srcDoc={preview?.html ?? ""} sandbox="" />
        </div>
        <p className="em-hint" style={{ padding: "0.5rem 0.75rem" }}>Con datos de ejemplo. Los de verdad (nombre, pedido, productos) los pone la tienda al enviarlo.</p>
      </Panel>
    </div>
  );
}
