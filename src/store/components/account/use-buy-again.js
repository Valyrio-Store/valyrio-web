import { useState } from "react";
import { toast } from "react-toastify";
import { useCart } from "../../context/cart-context";

/** Agrega al carrito los productos de un pedido anterior (lo que siga disponible). */
export function useBuyAgain() {
  const { add } = useCart();
  const [busy, setBusy] = useState(null);

  const buyAgain = async (o) => {
    setBusy(o.orden_pk);
    let ok = 0;
    for (const it of o.ordenItem) {
      if (await add({ productId: it.producto_fk, size: it.talla?.nombre, quantity: it.cantidad, name: it.producto.nombre, quiet: true, personalizacion: it.personalizacion })) ok++;
    }
    setBusy(null);
    if (ok === o.ordenItem.length) toast.success("Agregamos tu pedido al carrito");
    else if (ok > 0) toast.info("Agregamos lo que aún está disponible");
    else toast.error("Estos productos ya no tienen existencias");
  };

  return { busy, buyAgain };
}
