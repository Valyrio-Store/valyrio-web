import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { getUsers, updateUserStatus } from "../../../api/users";
import { getAllOrders } from "../../../api/orders";
import { fullName, spentByCustomer, userKpis } from "./user-utils";

/** Usuarios, sus órdenes, indicadores y activar / desactivar cuentas. */
export function useUsers() {
  const [users, setUsers] = useState(null);
  const [orders, setOrders] = useState(null);
  const [selected, setSelected] = useState(null);
  const [toggling, setToggling] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    getUsers()
      .then((r) => setUsers(r.usuarios ?? []))
      .catch(() => setUsers([]));
  }, []);
  useEffect(() => {
    load();
    getAllOrders()
      .then((r) => setOrders(r.data ?? []))
      .catch(() => setOrders([]));
  }, [load]);

  const gasto = useMemo(() => spentByCustomer(orders), [orders]);
  const kpi = useMemo(() => userKpis(users, gasto), [users, gasto]);

  const confirmToggle = async () => {
    const nuevo = toggling.estado === "Activo" ? "Inactivo" : "Activo";
    setBusy(true);
    try {
      await updateUserStatus(nuevo, toggling.usuario_fk);
      toast.success(`Cuenta de ${fullName(toggling)} ${nuevo === "Activo" ? "reactivada" : "desactivada"}`);
      setSelected((s) => (s && s.usuario_fk === toggling.usuario_fk ? { ...s, estado: nuevo } : s));
      setToggling(null);
      load();
    } catch (e) {
      toast.error(e.message || "No se pudo actualizar la cuenta");
    } finally {
      setBusy(false);
    }
  };

  return { reload: load, users, orders, gasto, kpi, selected, setSelected, toggling, setToggling, busy, confirmToggle };
}
