import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@mui/material";
import { toast } from "sonner";
import { createZone, updateZone } from "../../../api/shipping-admin";
import styles from "./zone-dialog.module.css";

const EMPTY = { group: "", name: "", priceNio: "", active: true };

/** Crea o edita una zona de envío (barrio o municipio) y su precio en córdobas. */
export default function ZoneDialog({ open, zone, groups, onClose, onSaved }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setValues(zone ? { group: zone.group, name: zone.name, priceNio: String(zone.priceNio ?? ""), active: zone.active } : EMPTY);
    setErrors({});
  }, [open, zone]);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };

  const check = () => {
    const errs = {};
    if (!values.group.trim()) errs.group = "Indica el distrito o grupo.";
    if (!values.name.trim()) errs.name = "Escribe el nombre del barrio.";
    const price = Number(values.priceNio);
    if (values.priceNio === "" || Number.isNaN(price) || price < 0 || price > 100000) errs.priceNio = "Escribe un precio entre 0 y 100,000.";
    else if (Math.round(price * 100) !== price * 100) errs.priceNio = "Usa como máximo dos decimales.";
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = check();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const body = { group: values.group.trim(), name: values.name.trim(), priceNio: Number(values.priceNio), active: values.active };
    try {
      const saved = zone ? await updateZone(zone.id, body) : await createZone({ ...body, carrier: "local" });
      toast.success(zone ? "Zona actualizada" : "Zona agregada");
      onSaved(saved);
      onClose();
    } catch (error) {
      toast.error(error.details?.[0]?.message || error.message || "No se pudo guardar la zona");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="xs" fullWidth aria-label={zone ? "Editar zona" : "Nueva zona"}>
      <form onSubmit={submit} noValidate>
        <DialogContent className={`adm-portal ${styles.form}`}>
          <h2>{zone ? "Editar zona" : "Nueva zona"}</h2>
          <label className={styles.field} data-invalid={errors.group ? true : undefined}>
            Distrito o grupo
            <input className="adm-input" list="zone-groups" maxLength={120} value={values.group} onChange={set("group")} aria-invalid={Boolean(errors.group)} />
            <datalist id="zone-groups">{groups.map((g) => <option key={g} value={g} />)}</datalist>
            {errors.group && <small role="alert">{errors.group}</small>}
          </label>
          <label className={styles.field} data-invalid={errors.name ? true : undefined}>
            Barrio o municipio
            <input className="adm-input" maxLength={120} value={values.name} onChange={set("name")} aria-invalid={Boolean(errors.name)} />
            {errors.name && <small role="alert">{errors.name}</small>}
          </label>
          <label className={styles.field} data-invalid={errors.priceNio ? true : undefined}>
            Costo de envío (C$)
            <input className="adm-input" type="number" inputMode="decimal" min="0" step="0.01" value={values.priceNio} onChange={set("priceNio")} aria-invalid={Boolean(errors.priceNio)} />
            {errors.priceNio && <small role="alert">{errors.priceNio}</small>}
          </label>
          <label className={styles.check}>
            <input type="checkbox" checked={values.active} onChange={set("active")} /> Entregamos aquí (visible en el checkout)
          </label>
          <div className={styles.actions}>
            <button type="button" className="adm-btn" onClick={onClose} disabled={busy}>Cancelar</button>
            <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>{busy ? "Guardando…" : "Guardar"}</button>
          </div>
        </DialogContent>
      </form>
    </Dialog>
  );
}
