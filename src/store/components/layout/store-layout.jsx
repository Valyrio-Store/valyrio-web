import { Suspense, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { CartProvider } from "../../context/cart-context";
import { Header } from "./header";
import { Footer } from "./footer";
import { CartDrawer } from "./cart-drawer";
import { PageLoader } from "./page-loader";
import { WhatsAppButton } from "./whatsapp-button";
import { applyTheme } from "../../lib/theme";
import { ScrollManager } from "../../../hooks/use-scroll-manager";
import "../../styles/base.css";

/**
 * Sección de la página: /tienda y /tienda/:categoria son la misma página (solo cambia la grilla),
 * así que comparten clave y no se vuelven a montar al cambiar de categoría.
 * El scroll lo maneja <ScrollManager>: cualquier navegación vuelve arriba (también desde el footer),
 * salvo los chips de categoría, que piden quedarse con state.keepScroll.
 */
const sectionOf = (pathname) => (pathname === "/tienda" || pathname.startsWith("/tienda/") ? "/tienda" : pathname);

/**
 * Tema por ruta: la sección de camisetas usa el negro y gris de Valyrio Store.
 * En /producto/:id decide la ficha (según si el producto es una camiseta por encargo).
 */
function RouteTheme() {
  const { pathname } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    // Al cargar la página directamente en camisetas no hay nada que animar.
    const animate = !first.current;
    first.current = false;
    if (pathname.startsWith("/producto/")) return;
    applyTheme(pathname.startsWith("/tienda/camisetas") ? "store" : "plus", { animate });
  }, [pathname]);
  // Al salir de la tienda (admin, login) siempre se vuelve al tema base.
  useEffect(() => () => applyTheme("plus", { animate: false }), []);
  return null;
}

/** Layout común de la tienda pública: header, contenido (lazy) y footer. */
export default function StoreLayout() {
  const { pathname } = useLocation();
  return (
    <CartProvider>
      <div className="store">
        <a href="#main" className="skip-link">Saltar al contenido</a>
        <ScrollManager />
        <RouteTheme />
        <Header />
        <main id="main" tabIndex={-1}>
          <Suspense fallback={<PageLoader />}>
            <div key={sectionOf(pathname)} className="page-enter">
              <Outlet />
            </div>
          </Suspense>
        </main>
        <Footer />
        <CartDrawer />
        <WhatsAppButton />
      </div>
    </CartProvider>
  );
}
