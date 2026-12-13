import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../../auth/auth-context";
import {
  addToCart,
  clearCart,
  removeCartItem,
  getCart,
  updateCartItem,
} from "../../api/cart";

const CartContext = createContext(null);


const EXTRAS_KEY = "valyrio:cart-extras";
const readExtras = () => {
  try {
    return { gift: false, message: "", ...JSON.parse(localStorage.getItem(EXTRAS_KEY)) };
  } catch {
    return { gift: false, message: "" };
  }
};

/** Quita un elemento con View Transition cuando el navegador la soporta y no se pidió menos movimiento. */
const withViewTransition = (update) => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduce) return update();
  document.startViewTransition(() => flushSync(update));
};

/**
 * Estado del carrito de la tienda. Toda la persistencia pasa por la capa
 * api/cart (mock o API real), aquí solo se orquesta la UI.
 */
export function CartProvider({ children }) {
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [extras, setExtrasState] = useState(readExtras);

  const setExtras = useCallback((patch) => {
    setExtrasState((prev) => {
      const next = { ...prev, ...(typeof patch === "function" ? patch(prev) : patch) };
      localStorage.setItem(EXTRAS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const refresh = useCallback(async () => {
    try {
      const data = await getCart();
      setCart({ items: data.items || [], total: Number(data.total) || 0 });
    } catch (error) {
      console.error("No se pudo cargar el carrito", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Al iniciar o cerrar sesión se vuelve a pedir el carrito (cada usuario tiene el suyo).
  useEffect(() => {
    refresh();
  }, [refresh, token]);

  const add = useCallback(
    async ({ productId, size, quantity = 1, name, quiet = false, personalizacion }) => {
      try {
        await addToCart(productId, quantity, size, personalizacion);
        await refresh();
        setIsOpen(true);
        if (!quiet) toast.success(`${name ?? "Producto"} (${size}) agregado al carrito`);
        return true;
      } catch (error) {
        if (error.status === 401) {
          // Navegar es libre; para comprar hace falta una cuenta.
          toast.info("Inicia sesión para agregar productos al carrito");
          navigate("/login");
        } else if (!quiet) toast.error(error.message || "No se pudo agregar al carrito");
        return false;
      }
    },
    [refresh, navigate]
  );

  const setQuantity = useCallback(
    async (item, next) => {
      const action = next > item.cantidad ? "increment" : "decrement";
      // Actualización optimista
      setCart((c) => {
        const items = c.items.map((i) => (i.carritoItem_Id === item.carritoItem_Id ? { ...i, cantidad: next } : i));
        return { items, total: items.reduce((s, i) => s + Number(i.precio) * i.cantidad, 0) };
      });
      try {
        await updateCartItem(item.carritoItem_Id, item.talla, next, action);
      } finally {
        refresh();
      }
    },
    [refresh]
  );

  const remove = useCallback(
    async (item) => {
      withViewTransition(() =>
        setCart((c) => {
          const items = c.items.filter((i) => i.carritoItem_Id !== item.carritoItem_Id);
          return { items, total: items.reduce((s, i) => s + Number(i.precio) * i.cantidad, 0) };
        })
      );
      await removeCartItem(item.carritoItem_Id);
      refresh();
    },
    [refresh]
  );

  const clear = useCallback(async () => {
    await clearCart();
    await refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      ...cart,
      extras,
      setExtras,
      count: cart.items.reduce((s, i) => s + i.cantidad, 0),
      loading,
      isOpen,
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      add,
      setQuantity,
      remove,
      clear,
      refresh,
    }),
    [cart, loading, isOpen, add, setQuantity, remove, clear, refresh, extras, setExtras]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
};
