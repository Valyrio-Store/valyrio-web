import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getStoreSettings, updateStoreSettings } from "../../api/settings";
import { forgetDedicationFee } from "../../store/lib/use-dedication-fee";
import { Panel } from "./ui";

/** Valores de la tienda que se pueden cambiar sin tocar código: hoy, lo que cuesta la dedicatoria. */
export default function StoreSettings() {
  const [saved, setSaved] = useState(null);
  const [fee, setFee] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getStoreSettings()
      .then((s) => {
        setSaved(s.dedicationFeeNio);
        setFee(String(s.dedicationFeeNio));
      })
      .catch((e) => toast.error(e.message || "No se pudieron cargar los ajustes de la tienda"));
  }, []);

  const value = Number(fee);
  const invalid = fee.trim() === "" || !Number.isFinite(value) || value < 0 || value > 10000 || Math.round(value * 100) !== value * 100;

  const save = async (e) => {
    e.preventDefault();
    if (invalid) return setError("Escribe un monto entre 0 y 10,000, con hasta dos decimales.");
    setError("");
    setSaving(true);
    try {
      const next = await updateStoreSettings({ dedicationFeeNio: value });
      setSaved(next.dedicationFeeNio);
      setFee(String(next.dedicationFeeNio));
      forgetDedicationFee();
      toast.success("Tarifa guardada. Se aplica a los pedidos nuevos.");
    } catch (err) {
      toast.error(err.message || "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel title="Tarjeta de dedicatoria">
      <form onSubmit={save} noValidate style={{ display: "grid", gap: "0.9rem", maxInlineSize: 420 }}>
        <p className="muted" style={{ margin: 0 }}>
          Lo que se suma al total cuando un cliente agrega una dedicatoria a su pedido. Es una tarifa por pedido, no por producto. Los pedidos anteriores conservan lo que ya se cobró.
        </p>
        <label className="ps-field" data-invalid={error ? "" : undefined}>
          <span>Tarifa por pedido (C$)</span>
          <input
            className="adm-input"
            inputMode="decimal"
            value={fee}
            disabled={saved === null}
            onChange={(e) => {
              setFee(e.target.value);
              setError("");
            }}
          />
          {error && <small role="alert">{error}</small>}
          <small className="faint" style={{ fontWeight: 400 }}>Pon 0 si quieres que sea gratis.</small>
        </label>
        <div>
          <button type="submit" className="adm-btn adm-btn--primary" disabled={saving || saved === null || fee === String(saved)}>
            {saving ? "Guardando…" : "Guardar tarifa"}
          </button>
        </div>
      </form>
    </Panel>
  );
}
