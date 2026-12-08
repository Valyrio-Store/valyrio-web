import { ConfirmDialog } from "../ui";
import { money } from "../../lib/format";
import { cliente, conSaldo } from "./custom-order-utils";

/** Confirmación antes de entregar: recuerda cobrar el saldo si queda pendiente. */
export default function DeliverConfirmDialog({ confirm, busy, onClose, onConfirm }) {
  return (
    <ConfirmDialog
      open={Boolean(confirm)}
      title="Entregar encargo"
      confirmLabel={confirm && conSaldo(confirm.o) ? `Cobré ${money(confirm.o.saldo)}, entregar` : "Marcar entregado"}
      busy={busy}
      onClose={onClose}
      onConfirm={onConfirm}
    >
      {confirm &&
        (conSaldo(confirm.o)
          ? `${cliente(confirm.o)} todavía debe ${money(confirm.o.saldo)}. Confirma que cobraste el saldo antes de entregar la camiseta.`
          : `Se marcará como entregado el encargo de ${cliente(confirm.o)}.`)}
    </ConfirmDialog>
  );
}
