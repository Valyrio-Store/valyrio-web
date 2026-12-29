import { useState } from "react";

export const ROLE_OPTIONS = [
  { id: "customer", label: "Cliente" },
  { id: "courier", label: "Motorizado" },
  { id: "admin", label: "Administrador" },
];
const idOf = (u) => (u.roleId === 1 ? "admin" : u.roleId === 3 ? "courier" : "customer");

/** Selector para cambiar el rol de una cuenta; "Continuar" abre la confirmación. */
export default function RoleSection({ user, isSelf, onContinue }) {
  const current = idOf(user);
  const [role, setRole] = useState(current);
  return (
    <section style={{ display: "grid", gap: "0.5rem", marginBlockStart: "1rem" }} aria-label="Rol de la cuenta">
      <label className="adm-field">
        Rol de la cuenta
        <select className="adm-input" value={role} onChange={(e) => setRole(e.target.value)} disabled={isSelf}>
          {ROLE_OPTIONS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
      </label>
      {isSelf ? (
        <p className="muted" style={{ margin: 0, fontSize: "0.8125rem" }}>
          No puedes cambiar tu propio rol.
        </p>
      ) : (
        <button type="button" className="adm-btn adm-btn--sm" style={{ justifySelf: "start" }} disabled={role === current} onClick={() => onContinue(user, role)}>
          Continuar
        </button>
      )}
    </section>
  );
}
