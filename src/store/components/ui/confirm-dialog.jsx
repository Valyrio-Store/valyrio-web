import { useDialog } from "../../hooks/use-dialog";
import { Button } from "./button";
import styles from "./confirm-dialog.module.css";

/** Confirmación en modal propio (en lugar del confirm() del navegador). */
export function ConfirmDialog({ open, title, children, confirmLabel = "Confirmar", cancelLabel = "Cancelar", busy = false, onConfirm, onClose }) {
  const dialog = useDialog(open, busy ? () => {} : onClose);
  return (
    <dialog {...dialog} className={styles.dialog} aria-labelledby="confirm-title">
      <h2 id="confirm-title">{title}</h2>
      <p>{children}</p>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose} disabled={busy}>
          {cancelLabel}
        </Button>
        <Button onClick={onConfirm} loading={busy}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
