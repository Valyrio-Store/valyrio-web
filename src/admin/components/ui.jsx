import { Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import { LogoMark } from "../../store/components/layout/logo";
import { statusOf } from "../lib/orders";
import { CountUp } from "./count-up";

export function PageHeader({ title, subtitle, actions }) {
  return (
    <header className="adm-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="adm-head__actions">{actions}</div>}
    </header>
  );
}

/** Franja de indicadores. Cada hijo es un <Stat>. */
export const Stats = ({ children, label = "Indicadores" }) => (
  <section className="adm-stats" aria-label={label}>
    {children}
  </section>
);

/** Indicador. Si `value` es un número, cuenta desde 0 (para montos usa <CountMoney>). */
export function Stat({ label, value, hint, loading }) {
  return (
    <div className="adm-stat">
      <div className="adm-stat__label">{label}</div>
      <div className="adm-stat__value">{loading ? <span className="adm-skel" style={{ inlineSize: "60%", blockSize: "1.4rem" }} /> : typeof value === "number" ? <CountUp value={value} /> : value}</div>
      {hint && !loading && <div className="adm-stat__hint">{hint}</div>}
    </div>
  );
}

export function Panel({ title, action, children, flush, ...rest }) {
  return (
    <section className="adm-panel" {...rest}>
      {(title || action) && (
        <div className="adm-panel__head">
          {title && <h2>{title}</h2>}
          {action}
        </div>
      )}
      {flush ? children : <div className="adm-panel__body">{children}</div>}
    </section>
  );
}

/** Estado con punto de color: "● Completada". */
export function Status({ tone, children }) {
  return <span className={`adm-status${tone ? ` adm-status--${tone}` : ""}`}>{children}</span>;
}
export const OrderStatus = ({ estado }) => {
  const s = statusOf(estado);
  return <Status tone={s.tone}>{s.label}</Status>;
};

export function Avatar({ src, name = "", size }) {
  const style = size ? { inlineSize: size, blockSize: size, fontSize: size * 0.4 } : undefined;
  return <span className="adm-avatar" style={style}>{src ? <img src={src} alt="" /> : name.trim()[0]?.toUpperCase()}</span>;
}

/** Confirmación para acciones destructivas o de cobro. */
export function ConfirmDialog({ open, title, children, confirmLabel = "Confirmar", danger, busy, onConfirm, onClose }) {
  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="xs" fullWidth>
      <div className="adm-portal">
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <p className="muted" style={{ margin: 0 }}>
            {children}
          </p>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <button type="button" className="adm-btn" onClick={onClose} disabled={busy}>
            Cancelar
          </button>
          <button
            type="button"
            className={`adm-btn ${danger ? "adm-btn--danger" : "adm-btn--primary"}`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? "Procesando…" : confirmLabel}
          </button>
        </DialogActions>
      </div>
    </Dialog>
  );
}

/** Marca: emblema + "Valyrio Plus". */
export function Brand({ size = 30, caption = "Panel de administración" }) {
  return (
    <span className="adm-row" style={{ gap: "0.6rem" }}>
      <LogoMark size={size} />
      <span>
        <b style={{ display: "block", fontWeight: 600, lineHeight: 1.2 }}>Valyrio Plus</b>
        <span className="faint" style={{ display: "block", fontSize: "0.75rem" }}>
          {caption}
        </span>
      </span>
    </span>
  );
}
