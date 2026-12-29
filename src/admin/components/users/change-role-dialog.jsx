import { ConfirmDialog } from "../ui";
import { ROLE_OPTIONS } from "./role-section";
import { fullName, roleLabel } from "./user-utils";

const WARNING = {
  admin: "Podrá ver y cambiar todo en el panel: pedidos, productos, usuarios y ajustes. Dáselo solo a alguien de confianza.",
  courier: "Dejará de ser cliente y solo verá los pedidos que le asignes para entregar.",
  customer: "Perderá el acceso al panel y a los pedidos de entrega, y volverá a ser un cliente de la tienda.",
};

/** Alerta antes de cambiar el rol de una cuenta. */
export default function ChangeRoleDialog({ change, busy, onClose, onConfirm }) {
  const label = ROLE_OPTIONS.find((r) => r.id === change?.role)?.label ?? "";
  return (
    <ConfirmDialog
      open={Boolean(change)}
      title="¿Cambiar el rol de esta cuenta?"
      confirmLabel={`Sí, hacer ${label.toLowerCase()}`}
      danger={change?.role === "admin"}
      busy={busy}
      onClose={onClose}
      onConfirm={onConfirm}
    >
      {change && (
        <>
          <b>{fullName(change.user)}</b> pasará de <b>{roleLabel(change.user)}</b> a <b>{label}</b>. {WARNING[change.role]} El cambio se aplica en su próxima acción, sin necesidad de volver a iniciar sesión.
        </>
      )}
    </ConfirmDialog>
  );
}
