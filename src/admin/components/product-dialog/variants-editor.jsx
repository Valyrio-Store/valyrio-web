import { useState } from "react";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import FormError from "./form-error";
import StockStepper from "./stock-stepper";
import { SUGGESTED } from "./product-form";

/** Lista de variantes con su stock, campo para agregar una nueva y sugerencias por categoría. */
export default function VariantsEditor({ categoria, variants, label, error, onAdd, onUpdate, onRemove }) {
  const [draft, setDraft] = useState("");
  const add = (name) => {
    if (onAdd(name)) setDraft("");
  };
  const suggestions = (SUGGESTED[categoria] ?? []).filter((s) => !variants.some((v) => v.name.toLowerCase() === s.toLowerCase()));
  const lower = label.toLowerCase();

  return (
    <div data-invalid={error ? "" : undefined}>
      {variants.length > 0 && (
        <ul className="pd-variants">
          {variants.map((v) => (
            <li key={v.key} data-empty={Number(v.stock) === 0 || undefined}>
              <input className="adm-input" value={v.name} aria-label={`Nombre de la ${lower}`} onChange={(e) => onUpdate(v.key, { name: e.target.value })} />
              <StockStepper label={v.name || label} value={v.stock} onChange={(s) => onUpdate(v.key, { stock: s })} />
              <button type="button" className="adm-icon-btn" aria-label={`Quitar ${v.name}`} title="Quitar" onClick={() => onRemove(v.key)}>
                <DeleteOutlineRoundedIcon />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="pd-add">
        <input
          className="adm-input"
          value={draft}
          placeholder={`Nueva ${lower}, p. ej. «${SUGGESTED[categoria]?.[0] ?? "Única"}»`}
          aria-label={`Nueva ${lower}`}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(draft);
            }
          }}
        />
        <button type="button" className="adm-btn" onClick={() => add(draft)} disabled={!draft.trim()}>
          <AddRoundedIcon /> Agregar
        </button>
      </div>
      {suggestions.length > 0 && (
        <div className="pd-chips" aria-label="Sugerencias">
          <span className="faint">Rápido:</span>
          {suggestions.map((s) => (
            <button key={s} type="button" className="pd-chip" onClick={() => add(s)}>
              <AddRoundedIcon /> {s}
            </button>
          ))}
        </div>
      )}
      {error && <FormError>{error}</FormError>}
    </div>
  );
}
