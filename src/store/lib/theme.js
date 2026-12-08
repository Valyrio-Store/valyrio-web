/**
 * Tema por sección: "plus" (negro y dorado, Valyrio Plus) y "store" (negro y gris, Valyrio Store,
 * para las camisetas por encargo). El tema vive en <html data-theme> y cambia los tokens de color.
 *
 * El cambio se anima con una View Transition: el tema nuevo se revela en un círculo que nace donde
 * la persona hizo clic, y el emblema del header gira para cambiar de dorado a plata.
 * Con prefers-reduced-motion (o sin soporte) el cambio es instantáneo.
 */

let lastPointer = null;
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", (e) => (lastPointer = { x: e.clientX, y: e.clientY, t: performance.now() }), {
    capture: true,
    passive: true,
  });
}

export const currentTheme = () => document.documentElement.dataset.theme || "plus";

export function applyTheme(name, { animate = true } = {}) {
  const root = document.documentElement;
  if (currentTheme() === name) return;
  const set = () => {
    if (name === "plus") delete root.dataset.theme;
    else root.dataset.theme = name;
  };

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Sin animación al abrir la página directamente (primer segundo y medio de carga).
  const justLoaded = performance.now() < 1500;
  if (!animate || reduce || justLoaded || !document.startViewTransition || document.hidden) return set();

  // Origen del círculo: el último clic (si fue reciente) o el emblema del header.
  const recent = lastPointer && performance.now() - lastPointer.t < 4000;
  const logo = document.querySelector("[data-brand-mark]")?.getBoundingClientRect();
  const x = recent ? lastPointer.x : logo ? logo.left + logo.width / 2 : window.innerWidth / 2;
  const y = recent ? lastPointer.y : logo ? logo.top + logo.height / 2 : 0;
  root.style.setProperty("--vt-x", `${x}px`);
  root.style.setProperty("--vt-y", `${y}px`);

  root.classList.add("vt-theme");
  const vt = document.startViewTransition(set);
  vt.finished.finally(() => root.classList.remove("vt-theme"));
}
