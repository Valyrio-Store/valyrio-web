import { useCallback, useEffect, useRef } from "react";

const supportsClosedBy =
  typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype;

/**
 * Controla un <dialog> nativo abierto con showModal(): foco atrapado, Escape y backdrop.
 *
 * - Light dismiss declarativo con closedby="any"; en navegadores sin soporte (Safari)
 *   se cierra al hacer click fuera del rectángulo del diálogo.
 * - El scroll de fondo se contiene con CSS (overscroll-behavior en dialog y ::backdrop,
 *   ver styles/base.css) en vez de mutar overflow en <html>, que provoca saltos de layout.
 * - El estado de React es la fuente de verdad: cualquier cierre nativo llama a onClose.
 */
export function useDialog(open, onClose) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  const onClick = useCallback(
    (e) => {
      if (supportsClosedBy) return;
      const dialog = ref.current;
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      const inside =
        r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right;
      if (!inside) onClose();
    },
    [onClose]
  );

  // Escape / gesto "atrás" / light dismiss: dejamos que React cierre vía estado.
  const onCancel = useCallback(
    (e) => {
      e.preventDefault();
      onClose();
    },
    [onClose]
  );

  // Por si el diálogo se cierra por otra vía (p. ej. form method="dialog").
  const handleClose = useCallback(() => {
    if (open) onClose();
  }, [open, onClose]);

  return { ref, onClick, onCancel, onClose: handleClose, closedby: "any" };
}
