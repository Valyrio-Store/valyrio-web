import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { createProduct, getProductById, updateProduct } from "../../../api/products";
import { EMPTY, snap, stockStatus, toForm, toTallas, validate } from "./product-form";

/**
 * Estado del formulario de producto: carga al editar, validación, variantes y guardado.
 * El componente solo pinta; aquí vive toda la lógica.
 */
export function useProductForm({ open, product, onSaved, onDone }) {
  const editing = Boolean(product);
  const [form, setForm] = useState(EMPTY);
  const [initial, setInitial] = useState(snap(EMPTY));
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Carga el producto completo al editar (la lista trae solo los nombres de las tallas)
  useEffect(() => {
    if (!open) return;
    setTouched({});
    setSubmitted(false);
    if (!product) {
      setForm(EMPTY);
      setInitial(snap(EMPTY));
      return;
    }
    setLoading(true);
    getProductById(product.id)
      .then((p) => {
        const f = toForm(p);
        setForm(f);
        setInitial(snap(f));
      })
      .catch(() => toast.error("No se pudo cargar el producto"))
      .finally(() => setLoading(false));
  }, [open, product]);

  const errors = useMemo(() => validate(form), [form]);
  const status = useMemo(() => stockStatus(form.variants), [form.variants]);
  const dirty = snap(form) !== initial;
  const errorCount = Object.keys(errors).length;
  const show = (k) => (submitted || touched[k]) && errors[k];

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const onInput = (k) => (e) => set(k)(e.target.value);
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  /** Agrega una variante. Devuelve true si se agregó (para limpiar el campo). */
  const addVariant = (name) => {
    const n = name.trim();
    if (!n) return false;
    if (form.variants.some((v) => v.name.trim().toLowerCase() === n.toLowerCase())) {
      toast.info(`«${n}» ya está agregada`);
      return false;
    }
    setForm((f) => ({ ...f, variants: [...f.variants, { key: `${Date.now()}-${n}`, name: n, stock: 1 }] }));
    setTouched((t) => ({ ...t, variants: true }));
    return true;
  };
  const updateVariant = (key, patch) => setForm((f) => ({ ...f, variants: f.variants.map((v) => (v.key === key ? { ...v, ...patch } : v)) }));
  const removeVariant = (key) => setForm((f) => ({ ...f, variants: f.variants.filter((v) => v.key !== key) }));

  /** Guarda. Devuelve false si hay errores (el diálogo lleva al primero). */
  const save = async () => {
    setSubmitted(true);
    if (errorCount) return false;
    setSaving(true);
    const tallas = toTallas(form.variants);
    const price = Number(form.price);
    const cost = Number(form.cost) || 0;
    const weight = Number(form.weight);
    const estado = status.total > 0 ? "Disponible" : "Agotado";
    try {
      if (editing) {
        await updateProduct(product.id, {
          name: form.name.trim(),
          description: form.description.trim(),
          price,
          precioFabricacion: cost,
          pesoKg: weight,
          categoria: form.categoria,
          destacado: form.destacado,
          tallas,
          path: form.main,
          hoverPath: form.second,
          estado,
        });
        toast.success("Producto actualizado");
      } else {
        await createProduct(form.name.trim(), form.description.trim(), price, estado, tallas, [form.main, form.second].filter(Boolean), {
          categoria: form.categoria,
          destacado: form.destacado,
          precioFabricacion: cost,
          pesoKg: weight,
        });
        toast.success(`«${form.name.trim()}» agregado al catálogo`);
      }
      onSaved?.();
      onDone();
    } catch (error) {
      toast.error(error.details?.[0]?.message || error.message || "No se pudo guardar el producto");
    } finally {
      setSaving(false);
    }
    return true;
  };

  return {
    editing, form, loading, saving, submitted, errors, errorCount, status, dirty,
    show, set, onInput, blur, addVariant, updateVariant, removeVariant, save,
  };
}
