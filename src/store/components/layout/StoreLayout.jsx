import { Suspense, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { CartProvider } from "../../context/CartContext";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { PageLoader } from "./PageLoader";
import { WhatsAppButton } from "./WhatsAppButton";
import { applyTheme } from "../../lib/theme";
import "../../styles/base.css";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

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
        <ScrollToTop />
        <RouteTheme />
        <Header />
        <main id="main" tabIndex={-1}>
          <Suspense fallback={<PageLoader />}>
            <div key={pathname} className="page-enter">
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
