import { useEffect, useState } from "react";
import { LogoMark } from "../../components/layout/logo";
import styles from "./brand-showcase.module.css";

const FLIP_MS = 4500;
const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Panel de marca del login: el emblema dorado de Valyrio Plus es una moneda que gira
 * y muestra al reverso el emblema plateado de Valyrio Store.
 * - Con mouse: gira al pasar el cursor (o con foco de teclado).
 * - En táctil: alterna solo cada 4.5 s y también con un toque.
 * - Con prefers-reduced-motion: no alterna solo y el cambio es un fundido, sin giro.
 */
export function BrandShowcase() {
  const [store, setStore] = useState(false);
  const [hovering, setHovering] = useState(false);
  const showStore = store || hovering;

  // Autoplay solo en pantallas táctiles (sin hover) y sin preferencia de menos movimiento.
  useEffect(() => {
    if (canHover() || reducedMotion()) return;
    const id = setInterval(() => {
      if (!document.hidden) setStore((s) => !s);
    }, FLIP_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <aside className={styles.panel} data-store={showStore || undefined} aria-label="Nuestras marcas">
      <button
        type="button"
        className={styles.coinBtn}
        aria-pressed={store}
        aria-label={store ? "Mostrar Valyrio Plus" : "Mostrar Valyrio Store"}
        onClick={() => setStore((s) => !s)}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovering(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHovering(false)}
      >
        <span className={styles.halo} aria-hidden="true" />
        <span className={styles.coin} aria-hidden="true">
          <span className={`${styles.face} ${styles.front}`}>
            <LogoMark size={260} className={styles.mark} />
          </span>
          <span className={`${styles.face} ${styles.back}`}>
            <LogoMark size={260} className={styles.mark} />
          </span>
        </span>
      </button>

      <div className={styles.caption} aria-live="polite">
        <p className={styles.name}>
          Valyrio <span>{showStore ? "Store" : "Plus"}</span>
        </p>
        <p className={styles.line}>
          {showStore ? "Camisetas de fútbol por encargo, con tu nombre y número." : "Lentes, plata 925, relojes y perfumes en Managua."}
        </p>
      </div>
      <p className={styles.hint} aria-hidden="true">
        {canHover() ? "Pasa el cursor sobre el emblema" : "Toca el emblema"}
      </p>
    </aside>
  );
}
