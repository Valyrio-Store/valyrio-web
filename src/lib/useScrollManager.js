import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Scroll al navegar (tienda y admin):
 *
 * - Cambio de página (clic en un link, menú, footer…): vuelve arriba.
 * - Atrás / Adelante del navegador: restaura la posición en la que estabas en esa página.
 * - Links con #ancla: baja hasta ese elemento.
 * - Filtros que solo reemplazan la URL (búsqueda, orden, ?estado=) no mueven el scroll.
 * - Links que filtran dentro de la misma página (p. ej. los chips de categoría de la tienda)
 *   pueden pedir quedarse donde están con `state={{ keepScroll: true }}`.
 *
 * El navegador no puede restaurar solo porque las páginas cargan con lazy y datos async
 * (al volver, la página aún no tiene altura), así que se hace a mano con reintentos.
 */
const positions = new Map(); // location.key → scrollY
let currentKey = null; // página visible ahora: el listener guarda su posición
let frozen = false; // true entre el clic que navega y el render de la página nueva
let unfreeze;

/**
 * Foto de la posición justo antes de navegar. Hace falta porque mientras la página nueva carga
 * (lazy), la anterior puede encogerse y el navegador "recorta" el scroll antes de que cambie la URL.
 */
function snapshot() {
  if (currentKey && !frozen) positions.set(currentKey, window.scrollY);
  frozen = true;
  clearTimeout(unfreeze);
  unfreeze = setTimeout(() => (frozen = false), 2000); // por si el clic no terminó en navegación
}

if (typeof window !== "undefined") {
  if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  window.addEventListener("scroll", () => !frozen && currentKey && positions.set(currentKey, window.scrollY), { passive: true });
  window.addEventListener("click", (e) => e.target.closest?.("a[href]") && snapshot(), true);
  window.addEventListener("popstate", snapshot, true);
}

const jump = (top) => window.scrollTo({ top, left: 0, behavior: "instant" });

export function useScrollManager() {
  const location = useLocation();
  const navType = useNavigationType();
  const { key, pathname, search, hash, state } = location;
  const prevPath = useRef(null);

  useLayoutEffect(() => {
    // Antes de mover el scroll: desde aquí, lo que se desplace se guarda para la página nueva.
    currentKey = key;
    frozen = false;
    clearTimeout(unfreeze);
    const samePage = prevPath.current === pathname;
    prevPath.current = pathname;
    // Atrás / Adelante a una página ya visitada: restaurar, reintentando mientras la página termina de cargar.
    const target = navType === "POP" ? positions.get(key) : undefined;
    if (target != null) {
      let tries = 0;
      let raf;
      const tick = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        jump(Math.min(target, Math.max(0, max)));
        if (window.scrollY < target - 2 && tries++ < 60) raf = requestAnimationFrame(tick);
      };
      tick();
      // Si el usuario empieza a desplazarse, se deja de insistir.
      const stop = () => cancelAnimationFrame(raf);
      window.addEventListener("wheel", stop, { once: true, passive: true });
      window.addEventListener("touchstart", stop, { once: true, passive: true });
      return () => {
        stop();
        window.removeEventListener("wheel", stop);
        window.removeEventListener("touchstart", stop);
      };
    }

    // Filtros que reemplazan la URL en la misma página (?q=, ?estado=…): no mover nada.
    if (state?.keepScroll || (navType === "REPLACE" && samePage)) return;

    // #ancla: esperar a que exista el elemento (la página puede estar cargando).
    if (hash) {
      let tries = 0;
      let raf;
      const find = () => {
        const el = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (el) el.scrollIntoView({ block: "start" });
        else if (tries++ < 60) raf = requestAnimationFrame(find);
        else jump(0);
      };
      find();
      return () => cancelAnimationFrame(raf);
    }

    jump(0);
    // Solo reacciona a navegaciones (cada una trae una key nueva).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { pathname, search };
}

/** Componente para montar dentro de un layout con router. */
export function ScrollManager() {
  useScrollManager();
  return null;
}
