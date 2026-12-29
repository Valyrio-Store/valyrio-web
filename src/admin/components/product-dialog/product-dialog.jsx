import { useId, useRef, useState } from "react";
import { Dialog, useMediaQuery } from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import { CATEGORY_META, variantLabel } from "../../../store/lib/format";
import { ConfirmDialog } from "../ui";
import FormSection from "./form-section";
import FormField from "./form-field";
import MoneyInput from "./money-input";
import MarginMeter from "./margin-meter";
import VariantsEditor from "./variants-editor";
import ImageDropZone from "./image-drop-zone";
import ProductPreview from "./product-preview";
import { useProductForm } from "./use-product-form";
import { MAX_DESC, MAX_NAME } from "./product-form";

/**
 * Crear / editar producto.
 * Secciones: información básica, precio y margen, variantes con stock, imágenes y estado.
 * A la derecha, una vista previa en vivo de cómo se verá la tarjeta en la tienda.
 */

/** Lleva el foco (y el scroll del cuerpo del diálogo) al primer campo con error. */
function focusFirstInvalid(body) {
  const el = body?.querySelector("[data-invalid] input, [data-invalid] textarea, [data-invalid] select, [data-invalid] button");
  if (!el || !body) return;
  el.focus({ preventScroll: true });
  const top = el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 96;
  body.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}

function FooterState({ submitted, errorCount, dirty }) {
  if (submitted && errorCount) {
    return (
      <span className="pd-foot__bad">
        <ErrorOutlineRoundedIcon /> {errorCount === 1 ? "Falta 1 dato" : `Faltan ${errorCount} datos`}
      </span>
    );
  }
  if (!errorCount) {
    return (
      <span className="pd-foot__ok">
        <CheckRoundedIcon /> Listo para guardar
      </span>
    );
  }
  return dirty ? <span className="faint">Cambios sin guardar</span> : null;
}

const LoadingSkeleton = () => (
  <div className="pd-main" style={{ display: "grid", gap: 16 }}>
    {[140, 120, 160, 200].map((h, i) => (
      <span key={i} className="adm-skel" style={{ blockSize: h }} />
    ))}
  </div>
);

export default function ProductDialog({ open, product, onClose, onSaved }) {
  const fullScreen = useMediaQuery("(max-width: 720px)");
  const uid = useId().replace(/:/g, "");
  const [confirmClose, setConfirmClose] = useState(false);
  const bodyRef = useRef();
  const { editing, form, loading, saving, submitted, errors, errorCount, status, dirty, show, set, onInput, blur, addVariant, updateVariant, removeVariant, save } =
    useProductForm({ open, product, onSaved, onDone: onClose });

  const requestClose = () => {
    if (saving) return;
    if (dirty) setConfirmClose(true);
    else onClose();
  };

  const submit = async (e) => {
    e.preventDefault();
    const ok = await save();
    if (!ok) requestAnimationFrame(() => focusFirstInvalid(bodyRef.current));
  };

  const id = (k) => `${uid}-${k}`;
  const vLabel = variantLabel(form.categoria);
  const textProps = (k, field = k) => ({
    onChange: onInput(field),
    onBlur: blur(field),
    "aria-invalid": Boolean(show(field)),
    "aria-describedby": `${id(k)}-msg`,
  });

  return (
    <>
      <Dialog
        open={open}
        onClose={requestClose}
        fullScreen={fullScreen}
        maxWidth={false}
        PaperProps={{ className: "adm-portal pd-paper", component: "form", onSubmit: submit, noValidate: true }}
        aria-labelledby={id("title")}
      >
        <header className="pd-head">
          <div>
            <h2 id={id("title")}>{editing ? "Editar producto" : "Nuevo producto"}</h2>
            <p className="muted">{editing ? "Los cambios se ven en la tienda al guardar." : "Completa los datos y mira en vivo cómo quedará en la tienda."}</p>
          </div>
          <button type="button" className="adm-icon-btn" aria-label="Cerrar" onClick={requestClose}>
            <CloseRoundedIcon />
          </button>
        </header>

        <div className="pd-body" ref={bodyRef} aria-busy={loading || undefined}>
          {loading ? (
            <LoadingSkeleton />
          ) : (
            <div className="pd-main">
              <FormSection n={1} title="Información básica" hint="Lo que el cliente lee primero.">
                <FormField id={id("name")} label="Nombre" error={show("name")} count={form.name.length} max={MAX_NAME}>
                  <input
                    id={id("name")}
                    className="adm-input"
                    value={form.name}
                    maxLength={MAX_NAME}
                    placeholder="Ej.: Anillo de plata 925 con circonia"
                    {...textProps("name")}
                    autoFocus={!editing && !fullScreen}
                  />
                </FormField>
                <FormField id={id("cat")} label="Categoría" hint={`Las variantes se llamarán «${vLabel}».`}>
                  <select id={id("cat")} className="adm-select pd-select" value={form.categoria} onChange={onInput("categoria")} aria-describedby={`${id("cat")}-msg`}>
                    {Object.entries(CATEGORY_META).map(([k, m]) => (
                      <option key={k} value={k}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </FormField>
                <label className="pd-check" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.9rem" }}>
                  <input type="checkbox" checked={Boolean(form.destacado)} onChange={(e) => onInput("destacado")({ target: { value: e.target.checked } })} />
                  Añadir como favorito (aparece en «Los favoritos» del inicio)
                </label>
                <FormField id={id("desc")} label="Descripción" error={show("description")} count={form.description.length} max={MAX_DESC} hint="Materiales, medidas, qué incluye.">
                  <textarea
                    id={id("desc")}
                    className="adm-input pd-textarea"
                    rows={4}
                    value={form.description}
                    placeholder="Ej.: Plata esterlina 925, no se oxida. Incluye estuche y tarjeta de dedicatoria."
                    {...textProps("desc", "description")}
                  />
                </FormField>
              </FormSection>

              <FormSection n={2} title="Precio y margen" hint="El costo es solo para ti; no se muestra en la tienda.">
                <div className="pd-grid-2">
                  <FormField id={id("price")} label="Precio de venta" error={show("price")}>
                    <MoneyInput id={id("price")} value={form.price} onChange={onInput("price")} onBlur={blur("price")} invalid={Boolean(show("price"))} />
                  </FormField>
                  <FormField id={id("cost")} label="Costo" optional error={show("cost")}>
                    <MoneyInput id={id("cost")} value={form.cost} onChange={onInput("cost")} onBlur={blur("cost")} invalid={Boolean(show("cost"))} />
                  </FormField>
                </div>
                <MarginMeter price={form.price} cost={form.cost} />
              </FormSection>

              <FormSection
                n={3}
                title={`${vLabel}s y stock`}
                hint={`Cada ${vLabel.toLowerCase()} lleva sus propias unidades. Con 0 aparece como agotada.`}
                aside={
                  <span className="pd-total">
                    <b className="num">{status.total}</b> <span className="faint">unidades</span>
                  </span>
                }
              >
                <VariantsEditor
                  categoria={form.categoria}
                  variants={form.variants}
                  label={vLabel}
                  error={show("variants") ? errors.variants : null}
                  onAdd={addVariant}
                  onUpdate={updateVariant}
                  onRemove={removeVariant}
                />
              </FormSection>

              <FormSection n={4} title="Imágenes" hint="La principal se ve en el catálogo; la segunda aparece al pasar el mouse.">
                <div className="pd-images">
                  <ImageDropZone id={id("main")} big label="Foto principal" value={form.main} onChange={set("main")} error={show("main")} />
                  <ImageDropZone id={id("second")} label="Segunda foto (opcional)" value={form.second} onChange={set("second")} />
                </div>
              </FormSection>
            </div>
          )}

          <aside className="pd-aside">
            <ProductPreview f={form} status={status} />
          </aside>
        </div>

        <footer className="pd-foot">
          <span className="pd-foot__state" role="status">
            <FooterState submitted={submitted} errorCount={errorCount} dirty={dirty} />
          </span>
          <button type="button" className="adm-btn" onClick={requestClose} disabled={saving}>
            Cancelar
          </button>
          <button type="submit" className="adm-btn adm-btn--primary" disabled={saving || loading}>
            {saving ? "Guardando…" : editing ? "Guardar cambios" : "Crear producto"}
          </button>
        </footer>
      </Dialog>

      <ConfirmDialog
        open={confirmClose}
        title="¿Descartar cambios?"
        confirmLabel="Descartar"
        danger
        onClose={() => setConfirmClose(false)}
        onConfirm={() => {
          setConfirmClose(false);
          onClose();
        }}
      >
        Tienes cambios sin guardar en este producto. Si sales ahora se pierden.
      </ConfirmDialog>
    </>
  );
}
