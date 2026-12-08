import { useEffect, useState } from "react";
import { getCustomOrders } from "../../api/orders";
import { getProducts } from "../../api/products";
import { stockState } from "../lib/stock";

/** Contadores del menú: encargos listos para entregar y productos con stock bajo o agotados. */
export function useNavBadges(pathname) {
  const [badges, setBadges] = useState({});
  useEffect(() => {
    let alive = true;
    Promise.allSettled([getCustomOrders(), getProducts()]).then(([enc, prods]) => {
      if (!alive) return;
      setBadges({
        encargos: enc.status === "fulfilled" ? enc.value.ordenes.filter((o) => o.etapa === "listo").length : 0,
        stock: prods.status === "fulfilled" ? prods.value.filter((p) => ["bajo", "agotado"].includes(stockState(p).id)).length : 0,
      });
    });
    return () => {
      alive = false;
    };
  }, [pathname]);
  return badges;
}
