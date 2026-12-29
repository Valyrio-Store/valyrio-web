export const ROLE_OPTIONS = [
  { id: "customer", label: "Cliente" },
  { id: "courier", label: "Motorizado" },
  { id: "admin", label: "Administrador" },
];
const idOf = (u) => (u.roleId === 1 ? "admin" : u.roleId === 3 ? "courier" : "customer");

/** Rol de la cuenta como selector compacto junto al estado; al elegir otro se abre la confirmación. */
export default function RoleSelect({ user, isSelf, onChange }) {
  const current = idOf(user);
  if (isSelf) return <span className="muted">{ROLE_OPTIONS.find((r) => r.id === current)?.label}</span>;
  return (
    <select
      className="adm-input"
      style={{ inlineSize: "auto", minBlockSize: 0, paddingBlock: 2, paddingInline: "0.5rem", fontSize: "0.8125rem" }}
      aria-label="Rol de la cuenta"
      value={current}
      onChange={(e) => e.target.value !== current && onChange(user, e.target.value)}
    >
      {ROLE_OPTIONS.map((r) => (
        <option key={r.id} value={r.id}>
          {r.label}
        </option>
      ))}
    </select>
  );
}
