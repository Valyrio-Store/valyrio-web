import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";

/** Unidades de una variante: − / campo / +. */
export default function StockStepper({ value, onChange, label }) {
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
