import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getStoreSettings, updateStoreSettings } from "../../api/settings";
import { forgetDedicationFee } from "../../store/lib/use-dedication-fee";
import { forgetPaypalEnabled } from "../../store/lib/use-paypal-enabled";
import { Panel } from "./ui";

/** Valores de la tienda que se pueden cambiar sin tocar código: hoy, lo que cuesta la dedicatoria. */
export default function StoreSettings() {
  const [saved, setSaved] = useState(null);
  const [fee, setFee] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [paypal, setPaypal] = useState(null);

  useEffect(() => {
    getStoreSettings()
      .then((s) => {
        setSaved(s.dedicationFeeNio);
        setFee(String(s.dedicationFeeNio));
        setPaypal(s.paypalEnabled);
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

  const togglePaypal = async (next) => {
    setPaypal(next);
    try {
      const saved = await updateStoreSettings({ paypalEnabled: next });
      setPaypal(saved.paypalEnabled);
      forgetPaypalEnabled();
      toast.success(saved.paypalEnabled ? "PayPal activado en la tienda." : "PayPal desactivado en la tienda.");
    } catch (err) {
      setPaypal(!next);
      toast.error(err.message || "No se pudo guardar");
    }
  };

  return (
    <>
    <Panel title="Pagos">
      <label style={{ display: "flex", gap: "0.6rem", alignItems: "center" }}>
        <input type="checkbox" checked={paypal === true} disabled={paypal === null} onChange={(e) => togglePaypal(e.target.checked)} />
        <span>Aceptar pagos con PayPal</span>
      </label>
      <p className="muted" style={{ margin: "0.5rem 0 0" }}>Si está desactivado, el cliente solo ve el pago por WhatsApp y la API rechaza nuevos pagos con PayPal.</p>
    </Panel>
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
    </>
  );
}
