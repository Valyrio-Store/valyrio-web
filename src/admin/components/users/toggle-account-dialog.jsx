import { ConfirmDialog } from "../ui";
import { fullName, isActive } from "./user-utils";

/** Confirmación para desactivar o reactivar una cuenta. */
export default function ToggleAccountDialog({ user, busy, onClose, onConfirm }) {
  const active = user ? isActive(user) : false;
  return (
    <ConfirmDialog
      open={Boolean(user)}
      title={active ? "Desactivar cuenta" : "Reactivar cuenta"}
      confirmLabel={active ? "Desactivar" : "Reactivar"}
      danger={active}
      busy={busy}
      onClose={onClose}
      onConfirm={onConfirm}
    >
      {user &&
        (active
          ? `${fullName(user)} no podrá iniciar sesión hasta que reactives su cuenta. Sus órdenes se conservan.`
          : `${fullName(user)} podrá volver a iniciar sesión y comprar.`)}
    </ConfirmDialog>
  );
}
