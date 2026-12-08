import { useEffect, useMemo, useState } from "react";
import { getStats } from "../../../api/stats";
import { getEncargos, getResumeOrdenes } from "../../../api/orders";
import { getAllProuducs } from "../../../api/products";
import { pendingTasks, salesKpis } from "./dashboard-utils";

/** Estadísticas, órdenes, productos y encargos del resumen, con sus indicadores derivados. */
export function useDashboardData() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState(null);
  const [products, setProducts] = useState([]);
  const [encargos, setEncargos] = useState([]);

  useEffect(() => {
    getStats().then((r) => setStats(r.data)).catch(() => setStats({}));
    getResumeOrdenes().then((r) => setOrders(r.data ?? [])).catch(() => setOrders([]));
    getAllProuducs().then(setProducts).catch(() => {});
    getEncargos().then((r) => setEncargos(r.ordenes)).catch(() => {});
  }, []);

  const kpi = useMemo(() => salesKpis(orders), [orders]);
  const tareas = useMemo(() => pendingTasks({ encargos, orders, products }), [encargos, orders, products]);

  return { stats, orders, kpi, tareas };
}
