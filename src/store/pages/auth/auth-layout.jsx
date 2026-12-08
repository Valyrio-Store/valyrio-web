import { Suspense } from "react";
import { Link, Outlet } from "react-router-dom";
import { Logo } from "../../components/layout/logo";
import { PageLoader } from "../../components/layout/page-loader";
import { Icon } from "../../components/ui/icon";
import { BRAND } from "../../../config/app";
import "../../styles/base.css";
import { BrandShowcase } from "./brand-showcase";
import styles from "./auth.module.css";

/** Layout a pantalla dividida para login / registro / recuperación. */
export default function AuthLayout() {
  return (
    <div className={`store ${styles.shell}`}>
      <a href="#main" className="skip-link">Saltar al contenido</a>
      <div className={styles.formSide}>
        <header className={styles.top}>
          <Logo />
          <Link to="/" className={styles.backHome}><Icon name="arrowLeft" size={16} /> Volver a la tienda</Link>
        </header>
        <main id="main" className={styles.main}>
          <Suspense fallback={<PageLoader />}>
            <div className="page-enter">
              <Outlet />
            </div>
          </Suspense>
        </main>
        <p className={styles.legal}>© {new Date().getFullYear()} {BRAND.name}</p>
      </div>
      {/* Panel de marca: en escritorio a la derecha, en móvil como banda arriba */}
      <BrandShowcase />
    </div>
  );
}
