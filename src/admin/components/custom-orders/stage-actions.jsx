import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import UndoRoundedIcon from "@mui/icons-material/UndoRounded";
import { ETAPAS, etapaIndex } from "../../lib/orders";
import { ACCION, conSaldo } from "./custom-order-utils";

/** Botones para regresar a la etapa anterior o avanzar a la siguiente. */
export default function StageActions({ o, busy, onMove, compact }) {
  const i = etapaIndex(o.etapa);
  const next = ETAPAS[i + 1];
  const prev = ETAPAS[i - 1];
  return (
    <>
      {prev && (
        <button type="button" className="adm-icon-btn" disabled={busy} onClick={() => onMove(o, prev)} title={`Regresar a "${prev.label}"`} aria-label={`Regresar a ${prev.label}`}>
          <UndoRoundedIcon />
        </button>
      )}
      {next && (
        <button
          type="button"
          className={`adm-btn adm-btn--sm${next.id === "entregado" ? " adm-btn--primary" : ""}`}
          disabled={busy}
          onClick={() => onMove(o, next)}
          style={compact ? undefined : { flex: 1 }}
        >
          {next.id === "entregado" ? (conSaldo(o) ? "Cobrar y entregar" : "Entregar") : ACCION[next.id]}
          <ArrowForwardRoundedIcon />
        </button>
      )}
    </>
  );
}
