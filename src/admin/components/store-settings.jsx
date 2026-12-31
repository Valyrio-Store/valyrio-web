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
  const [rate, setRate] = useState("");
  const [savedRate, setSavedRate] = useState(null);
  const [savingRate, setSavingRate] = useState(false);

  useEffect(() => {
    getStoreSettings()
      .then((s) => {
        setSaved(s.dedicationFeeNio);
        setFee(String(s.dedicationFeeNio));
        setPaypal(s.paypalEnabled);
        setSavedRate(s.exchangeRateNio);
        setRate(String(s.exchangeRateNio));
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

  const rateValue = Number(rate);
  const rateInvalid = rate.trim() === "" || !Number.isFinite(rateValue) || rateValue <= 0 || rateValue > 1000;

  const saveRate = async (e) => {
    e.preventDefault();
    if (rateInvalid) return toast.error("Escribe una tasa mayor que 0, por ejemplo 37.");
    setSavingRate(true);
    try {
      const next = await updateStoreSettings({ exchangeRateNio: rateValue });
      setSavedRate(next.exchangeRateNio);
      setRate(String(next.exchangeRateNio));
      toast.success("Tasa guardada. Aplica a los pagos con PayPal nuevos.");
    } catch (err) {
      toast.error(err.message || "No se pudo guardar la tasa");
    } finally {
      setSavingRate(false);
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
    <Panel title="Tasa de cambio">
      <form onSubmit={saveRate} noValidate style={{ display: "grid", gap: "0.9rem", maxInlineSize: 420 }}>
        <p className="muted" style={{ margin: 0 }}>
          Córdobas por cada US$ 1. Se usa para cobrar en dólares con PayPal y se muestra en el pedido y en el correo. Cámbiala cuando cambie el dólar.
        </p>
        <label className="ps-field">
          <span>Tasa (C$ por US$ 1)</span>
          <input className="adm-input" inputMode="decimal" value={rate} disabled={savedRate === null} onChange={(e) => setRate(e.target.value)} />
        </label>
        <div>
          <button type="submit" className="adm-btn adm-btn--primary" disabled={savingRate || savedRate === null || rate === String(savedRate) || rateInvalid}>
            {savingRate ? "Guardando…" : "Guardar tasa"}
          </button>
        </div>
      </form>
    </Panel>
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
