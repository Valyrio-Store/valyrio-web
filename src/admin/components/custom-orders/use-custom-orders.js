import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { getCustomOrders, updateCustomOrder } from "../../../api/orders";
import { money } from "../../lib/format";
import { conSaldo, customOrderKpis } from "./custom-order-utils";

/** Carga los encargos y los mueve de etapa (entregar pide confirmación y cobra el saldo). */
export function useCustomOrders() {
  const [encargos, setEncargos] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    getCustomOrders()
      .then((r) => setEncargos(r.ordenes))
      .catch((e) => {
        setError(e.message);
        setEncargos([]);
      });
  }, []);

  const kpi = useMemo(() => customOrderKpis(encargos), [encargos]);

  const move = async (o, to) => {
    setBusy(o.orden_pk);
    try {
      const cobrar = to.id === "entregado" && conSaldo(o);
      const updated = await updateCustomOrder(o.orden_pk, { etapa: to.id, saldoPagado: cobrar });
      setEncargos((list) => list.map((x) => (x.orden_pk === o.orden_pk ? updated : x)));
      toast.success(cobrar ? `Saldo de ${money(o.saldo)} cobrado. Encargo entregado.` : `Movido a "${to.label}"`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(null);
      setConfirm(null);
    }
  };
  const requestMove = (o, to) => (to.id === "entregado" ? setConfirm({ o, to }) : move(o, to));

  return { encargos, error, kpi, busy, confirm, setConfirm, move, requestMove };
}
