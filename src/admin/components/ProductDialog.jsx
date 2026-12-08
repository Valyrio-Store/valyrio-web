import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Dialog, useMediaQuery } from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import { toast } from "react-toastify";
import { createProduct, getProuductById, updateProduct } from "../../Api/user/productsApi";
import { CATEGORY_META, variantLabel } from "../../store/lib/format";
import { ConfirmDialog, Status } from "./ui";
import { LOW_STOCK, money } from "../lib";

/**
 * Crear / editar producto.
 * Secciones: información básica, precio y margen, variantes con stock, imágenes y estado.
 * A la derecha, una vista previa en vivo de cómo se verá la tarjeta en la tienda.
 */

const MAX_NAME = 80;
const MAX_DESC = 500;
const MAX_MB = 5;

/** Variantes sugeridas por categoría (atajos para no escribirlas). */
const SUGGESTED = {
  camisetas: ["S", "M", "L", "XL", "XXL"],
  joyeria: ["Ajustable", "6", "7", "8", "9"],
  lentes: ["Blue block", "Fotocromático", "Sol"],
  relojes: ["Plateado", "Dorado", "Negro"],
  perfumes: ["50 ml", "100 ml", "200 ml"],
  billeteras: ["Negro", "Café"],
};

const EMPTY = { name: "", categoria: "joyeria", description: "", price: "", cost: "", variants: [], main: null, second: null };

/** Huella del formulario para saber si hay cambios sin guardar. */
const snap = (f) => JSON.stringify({ ...f, main: f.main instanceof File ? `${f.main.name}:${f.main.size}` : f.main, second: f.second instanceof File ? `${f.second.name}:${f.second.size}` : f.second });

const urlOf = (img) => (img instanceof File ? URL.createObjectURL(img) : img || null);

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = "Escribe el nombre del producto.";
  else if (f.name.trim().length < 3) e.name = "El nombre es muy corto.";
  if (f.description.length > MAX_DESC) e.description = `Máximo ${MAX_DESC} caracteres.`;
  const price = Number(f.price);
  if (f.price === "" || !(price > 0)) e.price = "Indica un precio mayor que 0.";
  const cost = Number(f.cost);
  if (f.cost !== "" && (cost < 0 || Number.isNaN(cost))) e.cost = "El costo no puede ser negativo.";
  else if (f.cost !== "" && price > 0 && cost >= price) e.cost = "El costo es igual o mayor que el precio: venderías sin ganancia.";
  if (!f.variants.length) e.variants = "Agrega al menos una variante (aunque sea «Única»).";
  else {
    const names = f.variants.map((v) => v.name.trim().toLowerCase());
    if (names.some((n) => !n)) e.variants = "Hay una variante sin nombre.";
    else if (new Set(names).size !== names.length) e.variants = "Hay variantes repetidas.";
  }
  if (!f.main) e.main = "Sube la foto principal.";
  return e;
}

function stockStatus(variants) {
  const total = variants.reduce((s, v) => s + (Number(v.stock) || 0), 0);
  if (total === 0) return { label: "Agotado", tone: "bad", total };
  if (total <= LOW_STOCK) return { label: "Stock bajo", tone: "warn", total };
  return { label: "Disponible", tone: "ok", total };
}

/* ---------- Piezas ---------- */

function Section({ n, title, hint, children, aside }) {
  return (
    <section className="pd-section">
      <header className="pd-section__head">
        <span className="pd-section__n" aria-hidden="true">
          {n}
        </span>
        <div>
          <h3>{title}</h3>
          {hint && <p>{hint}</p>}
        </div>
        {aside}
      </header>
      <div className="pd-section__body">{children}</div>
    </section>
  );
}

function Field({ label, error, hint, count, max, optional, children, id }) {
  return (
    <div className="pd-field" data-invalid={error ? "" : undefined}>
      <div className="pd-field__top">
        <label htmlFor={id}>
          {label}
          {optional && <span className="faint"> (opcional)</span>}
        </label>
        {max != null && (
          <span className={`pd-count${count > max ? " pd-count--over" : ""}`} aria-hidden="true">
            {count}/{max}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p className="pd-error" id={`${id}-msg`}>
          <ErrorOutlineRoundedIcon aria-hidden="true" /> {error}
        </p>
      ) : (
        hint && (
          <p className="pd-hint" id={`${id}-msg`}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function DropZone({ label, value, onChange, error, big, id }) {
  const [over, setOver] = useState(false);
  const input = useRef();
  const url = useMemo(() => urlOf(value), [value]);

  const take = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Ese archivo no es una imagen.");
    if (file.size > MAX_MB * 1024 * 1024) return toast.error(`La imagen pesa más de ${MAX_MB} MB.`);
    onChange(file);
  };

  return (
    <div className={`pd-drop${big ? " pd-drop--big" : ""}`} data-over={over || undefined} data-invalid={error ? "" : undefined} data-filled={url ? "" : undefined}>
      <input
        ref={input}
        id={id}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label={label}
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        className="pd-drop__target"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          take(e.dataTransfer.files?.[0]);
        }}
        aria-describedby={error ? `${id}-err` : undefined}
      >
        {url ? (
          <>
            <img src={url} alt="" />
            <span className="pd-drop__overlay">Cambiar imagen</span>
          </>
        ) : (
          <span className="pd-drop__empty">
            {big ? <CloudUploadOutlinedIcon /> : <ImageOutlinedIcon />}
            <b>{label}</b>
            <span className="faint">{big ? `Arrastra aquí o haz clic · JPG, PNG o WebP hasta ${MAX_MB} MB` : "Arrastra o haz clic"}</span>
          </span>
        )}
      </button>
      {value instanceof File && (
        <span className="pd-drop__file" title={value.name}>
          {value.name} · {(value.size / 1024).toFixed(0)} KB
        </span>
      )}
      {error && (
        <p className="pd-error" id={`${id}-err`}>
          <ErrorOutlineRoundedIcon aria-hidden="true" /> {error}
        </p>
      )}
    </div>
  );
}

function Stepper({ value, onChange, label }) {
  const n = Number(value) || 0;
  return (
    <div className="pd-stepper" role="group" aria-label={label}>
      <button type="button" aria-label="Quitar una unidad" onClick={() => onChange(Math.max(0, n - 1))} disabled={n <= 0}>
        <RemoveRoundedIcon />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={value}
        aria-label={`${label}, unidades`}
        onChange={(e) => onChange(e.target.value === "" ? "" : Math.max(0, Math.floor(Number(e.target.value))))}
      />
      <button type="button" aria-label="Agregar una unidad" onClick={() => onChange(n + 1)}>
        <AddRoundedIcon />
      </button>
    </div>
  );
}

function MarginMeter({ price, cost }) {
  const p = Number(price) || 0;
  const c = Number(cost) || 0;
  if (!p || cost === "") {
    return <div className="pd-margin pd-margin--empty">Agrega precio y costo para calcular el margen.</div>;
  }
  const gain = p - c;
  const pct = (gain / p) * 100;
  const tone = pct < 20 ? "bad" : pct < 35 ? "warn" : "ok";
  const msg = pct < 0 ? "Pierdes dinero en cada venta" : pct < 20 ? "Margen bajo" : pct < 35 ? "Margen aceptable" : "Buen margen";
  return (
    <div className={`pd-margin pd-margin--${tone}`}>
      <div className="pd-margin__nums">
        <div>
          <span className="faint">Ganancia por unidad</span>
          <b className="num">{money(gain)}</b>
        </div>
        <div style={{ textAlign: "end" }}>
          <span className="faint">Margen</span>
          <b className="num">{pct.toFixed(0)}%</b>
        </div>
      </div>
      <div className="pd-margin__bar" aria-hidden="true">
        <span style={{ inlineSize: `${Math.max(0, Math.min(100, pct))}%` }} />
      </div>
      <span className="pd-margin__msg">{msg}</span>
    </div>
  );
}

function Preview({ f, status }) {
  const main = useMemo(() => urlOf(f.main), [f.main]);
  const second = useMemo(() => urlOf(f.second), [f.second]);
  const meta = CATEGORY_META[f.categoria];
  return (
    <div className="pd-preview">
      <div className="pd-preview__label">Vista previa en la tienda</div>
      <div className="pd-card">
        <div className="pd-card__media" data-has-second={second ? "" : undefined}>
          {main ? <img src={main} alt="" /> : <ImageOutlinedIcon className="pd-card__ph" />}
          {second && <img src={second} alt="" className="pd-card__second" />}
          <span className="pd-card__badge">Nuevo</span>
        </div>
        <div className="pd-card__body">
          <span className="pd-card__cat">{meta?.label ?? "Sin categoría"}</span>
          <b className="pd-card__name">{f.name.trim() || "Nombre del producto"}</b>
          <span className="pd-card__price num">{Number(f.price) > 0 ? money(f.price) : "C$ —"}</span>
        </div>
      </div>
      {second && <p className="pd-hint" style={{ textAlign: "center" }}>Pasa el mouse sobre la foto para ver la segunda imagen.</p>}

      <dl className="pd-summary">
        <div>
          <dt>Estado</dt>
          <dd>
            <Status tone={status.tone}>{status.label}</Status>
          </dd>
        </div>
        <div>
          <dt>Unidades</dt>
          <dd className="num">{status.total}</dd>
        </div>
        <div>
          <dt>{variantLabel(f.categoria)}s</dt>
          <dd>{f.variants.length ? f.variants.map((v) => v.name || "—").join(", ") : "—"}</dd>
        </div>
        <div>
          <dt>Valor en inventario</dt>
          <dd className="num">{money(status.total * (Number(f.price) || 0))}</dd>
        </div>
      </dl>
    </div>
  );
}

/* ---------- Diálogo ---------- */

export default function ProductDialog({ open, product, onClose, onSaved }) {
  const editing = Boolean(product);
  const fullScreen = useMediaQuery("(max-width: 720px)");
  const uid = useId().replace(/:/g, "");
  const [form, setForm] = useState(EMPTY);
  const [initial, setInitial] = useState(snap(EMPTY));
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [newVariant, setNewVariant] = useState("");
  const bodyRef = useRef();

  // Carga el producto completo al editar (la lista trae solo los nombres de las tallas)
  useEffect(() => {
    if (!open) return;
    setTouched({});
    setSubmitted(false);
    setNewVariant("");
    if (!product) {
      setForm(EMPTY);
      setInitial(snap(EMPTY));
      return;
    }
    setLoading(true);
    getProuductById(product.id)
      .then((p) => {
        const f = {
          name: p.name ?? "",
          categoria: p.categoria ?? "joyeria",
          description: p.description ?? "",
          price: p.price != null ? String(p.price) : "",
          cost: Number(p.precioFabricacion) ? String(p.precioFabricacion) : "",
          variants: (p.tallas ?? []).map((t, i) => ({ key: t.id ?? i, id: t.id, name: t.name ?? t.nombre ?? "", stock: Number(t.stock ?? t.cantidad ?? 0) })),
          main: p.path || null,
          second: p.hoverPath || null,
        };
        setForm(f);
        setInitial(snap(f));
      })
      .catch(() => toast.error("No se pudo cargar el producto"))
      .finally(() => setLoading(false));
  }, [open, product]);

  const errors = useMemo(() => validate(form), [form]);
  const status = useMemo(() => stockStatus(form.variants), [form.variants]);
  const dirty = snap(form) !== initial;
  const show = (k) => (submitted || touched[k]) && errors[k];
  const errorCount = Object.keys(errors).length;

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const onInput = (k) => (e) => set(k)(e.target.value);
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const addVariant = (name) => {
    const n = name.trim();
    if (!n) return;
    if (form.variants.some((v) => v.name.trim().toLowerCase() === n.toLowerCase())) return toast.info(`«${n}» ya está agregada`);
    setForm((f) => ({ ...f, variants: [...f.variants, { key: `${Date.now()}-${n}`, name: n, stock: 1 }] }));
    setTouched((t) => ({ ...t, variants: true }));
    setNewVariant("");
  };
  const updateVariant = (key, patch) => setForm((f) => ({ ...f, variants: f.variants.map((v) => (v.key === key ? { ...v, ...patch } : v)) }));
  const removeVariant = (key) => setForm((f) => ({ ...f, variants: f.variants.filter((v) => v.key !== key) }));

  const requestClose = () => {
    if (saving) return;
    if (dirty) setConfirmClose(true);
    else onClose();
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (errorCount) {
      // Lleva al primer campo con error
      requestAnimationFrame(() => {
        const el = bodyRef.current?.querySelector("[data-invalid] input, [data-invalid] textarea, [data-invalid] select, [data-invalid] button");
        const body = bodyRef.current;
        if (!el || !body) return;
        el.focus({ preventScroll: true });
        const top = el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 96;
        body.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      });
      return;
    }
    setSaving(true);
    const tallas = form.variants.map((v) => ({ ...(v.id ? { id: v.id } : {}), name: v.name.trim(), stock: Number(v.stock) || 0 }));
    const price = Number(form.price);
    const cost = Number(form.cost) || 0;
    try {
      if (editing) {
        await updateProduct(product.id, {
          name: form.name.trim(),
          description: form.description.trim(),
          price,
          precioFabricacion: cost,
          categoria: form.categoria,
          tallas,
          path: form.main,
          hoverPath: form.second,
          estado: status.total > 0 ? "Disponible" : "Agotado",
        });
        toast.success("Producto actualizado");
      } else {
        await createProduct(
          form.name.trim(),
          form.description.trim(),
          price,
          status.total > 0 ? "Disponible" : "Agotado",
          tallas,
          [form.main, form.second].filter(Boolean),
          { categoria: form.categoria, precioFabricacion: cost }
        );
        toast.success(`«${form.name.trim()}» agregado al catálogo`);
      }
      onSaved?.();
      onClose();
    } catch {
      toast.error("No se pudo guardar el producto");
    } finally {
      setSaving(false);
    }
  };

  const id = (k) => `${uid}-${k}`;
  const vLabel = variantLabel(form.categoria);
  const suggestions = (SUGGESTED[form.categoria] ?? []).filter((s) => !form.variants.some((v) => v.name.toLowerCase() === s.toLowerCase()));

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
            <div className="pd-main" style={{ display: "grid", gap: 16 }}>
              {[140, 120, 160, 200].map((h, i) => (
                <span key={i} className="adm-skel" style={{ blockSize: h }} />
              ))}
            </div>
          ) : (
            <div className="pd-main">
              <Section n={1} title="Información básica" hint="Lo que el cliente lee primero.">
                <Field id={id("name")} label="Nombre" error={show("name")} count={form.name.length} max={MAX_NAME}>
                  <input
                    id={id("name")}
                    className="adm-input"
                    value={form.name}
                    maxLength={MAX_NAME}
                    placeholder="Ej.: Anillo de plata 925 con circonia"
                    onChange={onInput("name")}
                    onBlur={blur("name")}
                    aria-invalid={Boolean(show("name"))}
                    aria-describedby={`${id("name")}-msg`}
                    autoFocus={!editing && !fullScreen}
                  />
                </Field>
                <Field id={id("cat")} label="Categoría" hint={`Las variantes se llamarán «${vLabel}».`}>
                  <select id={id("cat")} className="adm-select pd-select" value={form.categoria} onChange={onInput("categoria")} aria-describedby={`${id("cat")}-msg`}>
                    {Object.entries(CATEGORY_META).map(([k, m]) => (
                      <option key={k} value={k}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id={id("desc")} label="Descripción" optional error={show("description")} count={form.description.length} max={MAX_DESC} hint="Materiales, medidas, qué incluye.">
                  <textarea
                    id={id("desc")}
                    className="adm-input pd-textarea"
                    rows={4}
                    value={form.description}
                    placeholder="Ej.: Plata esterlina 925, no se oxida. Incluye estuche y tarjeta de dedicatoria."
                    onChange={onInput("description")}
                    onBlur={blur("description")}
                    aria-invalid={Boolean(show("description"))}
                    aria-describedby={`${id("desc")}-msg`}
                  />
                </Field>
              </Section>

              <Section n={2} title="Precio y margen" hint="El costo es solo para ti; no se muestra en la tienda.">
                <div className="pd-grid-2">
                  <Field id={id("price")} label="Precio de venta" error={show("price")}>
                    <div className="pd-money">
                      <span aria-hidden="true">C$</span>
                      <input
                        id={id("price")}
                        className="adm-input num"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        placeholder="0"
                        value={form.price}
                        onChange={onInput("price")}
                        onBlur={blur("price")}
                        aria-invalid={Boolean(show("price"))}
                        aria-describedby={`${id("price")}-msg`}
                      />
                    </div>
                  </Field>
                  <Field id={id("cost")} label="Costo" optional error={show("cost")}>
                    <div className="pd-money">
                      <span aria-hidden="true">C$</span>
                      <input
                        id={id("cost")}
                        className="adm-input num"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        placeholder="0"
                        value={form.cost}
                        onChange={onInput("cost")}
                        onBlur={blur("cost")}
                        aria-invalid={Boolean(show("cost"))}
                        aria-describedby={`${id("cost")}-msg`}
                      />
                    </div>
                  </Field>
                </div>
                <MarginMeter price={form.price} cost={form.cost} />
              </Section>

              <Section
                n={3}
                title={`${vLabel}s y stock`}
                hint={`Cada ${vLabel.toLowerCase()} lleva sus propias unidades. Con 0 aparece como agotada.`}
                aside={
                  <span className="pd-total">
                    <b className="num">{status.total}</b> <span className="faint">unidades</span>
                  </span>
                }
              >
                <div data-invalid={show("variants") ? "" : undefined}>
                  {form.variants.length > 0 && (
                    <ul className="pd-variants">
                      {form.variants.map((v) => (
                        <li key={v.key} data-empty={Number(v.stock) === 0 || undefined}>
                          <input
                            className="adm-input"
                            value={v.name}
                            aria-label={`Nombre de la ${vLabel.toLowerCase()}`}
                            onChange={(e) => updateVariant(v.key, { name: e.target.value })}
                          />
                          <Stepper label={v.name || vLabel} value={v.stock} onChange={(s) => updateVariant(v.key, { stock: s })} />
                          <button type="button" className="adm-icon-btn" aria-label={`Quitar ${v.name}`} title="Quitar" onClick={() => removeVariant(v.key)}>
                            <DeleteOutlineRoundedIcon />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="pd-add">
                    <input
                      className="adm-input"
                      value={newVariant}
                      placeholder={`Nueva ${vLabel.toLowerCase()}, p. ej. «${SUGGESTED[form.categoria]?.[0] ?? "Única"}»`}
                      aria-label={`Nueva ${vLabel.toLowerCase()}`}
                      onChange={(e) => setNewVariant(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addVariant(newVariant);
                        }
                      }}
                    />
                    <button type="button" className="adm-btn" onClick={() => addVariant(newVariant)} disabled={!newVariant.trim()}>
                      <AddRoundedIcon /> Agregar
                    </button>
                  </div>
                  {suggestions.length > 0 && (
                    <div className="pd-chips" aria-label="Sugerencias">
                      <span className="faint">Rápido:</span>
                      {suggestions.map((s) => (
                        <button key={s} type="button" className="pd-chip" onClick={() => addVariant(s)}>
                          <AddRoundedIcon /> {s}
                        </button>
                      ))}
                    </div>
                  )}
                  {show("variants") && (
                    <p className="pd-error">
                      <ErrorOutlineRoundedIcon aria-hidden="true" /> {errors.variants}
                    </p>
                  )}
                </div>
              </Section>

              <Section n={4} title="Imágenes" hint="La principal se ve en el catálogo; la segunda aparece al pasar el mouse.">
                <div className="pd-images">
                  <DropZone id={id("main")} big label="Foto principal" value={form.main} onChange={set("main")} error={show("main")} />
                  <DropZone id={id("second")} label="Segunda foto (opcional)" value={form.second} onChange={set("second")} />
                </div>
              </Section>
            </div>
          )}

          <aside className="pd-aside">
            <Preview f={form} status={status} />
          </aside>
        </div>

        <footer className="pd-foot">
          <span className="pd-foot__state" role="status">
            {submitted && errorCount ? (
              <span className="pd-foot__bad">
                <ErrorOutlineRoundedIcon /> {errorCount === 1 ? "Falta 1 dato" : `Faltan ${errorCount} datos`}
              </span>
            ) : !errorCount ? (
              <span className="pd-foot__ok">
                <CheckRoundedIcon /> Listo para guardar
              </span>
            ) : dirty ? (
              <span className="faint">Cambios sin guardar</span>
            ) : null}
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
