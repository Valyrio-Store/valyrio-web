import { useSyncExternalStore } from "react";

/**
 * Modo de color (claro / oscuro) de toda la app: tienda y admin.
 *
 * - La preferencia se guarda en localStorage ("system" | "light" | "dark"). Por defecto es "system":
 *   se sigue prefers-color-scheme y se actualiza en vivo si el sistema cambia.
 * - El modo resuelto vive en <html data-mode="light|dark">; los tokens CSS de la tienda
 *   (store/styles/tokens.css) y del admin (admin/admin.css) cambian con ese atributo.
 * - index.html aplica el modo antes del primer pintado (sin parpadeo); este módulo lo mantiene.
 * - Es independiente de data-theme (plus / store), que es el tema de marca por sección.
 */

const KEY = "valyrio-color-mode";
const PREFS = ["system", "light", "dark"];
const media = typeof window !== "undefined" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
const listeners = new Set();

function readPreference() {
  try {
    const v = localStorage.getItem(KEY);
    return PREFS.includes(v) ? v : "system";
  } catch {
    return "system";
  }
}

let preference = typeof window !== "undefined" ? readPreference() : "system";

const resolve = (pref) => (pref === "system" ? (media?.matches ? "dark" : "light") : pref);

let snapshot = { preference, mode: resolve(preference) };

function setRootMode(mode) {
  const root = document.documentElement;
  root.dataset.mode = mode;
  root.style.colorScheme = mode;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", mode === "dark" ? "#121110" : "#0b0a09");
}

function emit() {
  snapshot = { preference, mode: resolve(preference) };
  listeners.forEach((l) => l());
}

/** Aplica el modo con un círculo que se expande desde el clic (si el navegador y la persona lo permiten). */
function applyAnimated(mode, origin) {
  const root = document.documentElement;
  if (root.dataset.mode === mode) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !document.startViewTransition || document.hidden) return setRootMode(mode);
  root.style.setProperty("--vt-x", `${origin?.x ?? window.innerWidth / 2}px`);
  root.style.setProperty("--vt-y", `${origin?.y ?? 0}px`);
  root.classList.add("vt-mode");
  const vt = document.startViewTransition(() => setRootMode(mode));
  vt.finished.finally(() => root.classList.remove("vt-mode"));
}

/** Cambia la preferencia y la guarda. `origin` ({x, y}) es el punto desde donde se anima el cambio. */
export function setColorPreference(next, origin) {
  if (!PREFS.includes(next)) return;
  preference = next;
  try {
    if (next === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    /* modo privado: solo dura la sesión */
  }
  applyAnimated(resolve(next), origin);
  emit();
}

/** Alterna entre claro y oscuro (deja de seguir al sistema). */
export function toggleColorMode(origin) {
  setColorPreference(snapshot.mode === "dark" ? "light" : "dark", origin);
}

if (typeof window !== "undefined") {
  setRootMode(snapshot.mode);
  media?.addEventListener("change", () => {
    if (preference !== "system") return;
    setRootMode(resolve("system"));
    emit();
  });
  // Otra pestaña cambió la preferencia
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    preference = readPreference();
    setRootMode(resolve(preference));
    emit();
  });
}

const subscribe = (l) => (listeners.add(l), () => listeners.delete(l));
const getSnapshot = () => snapshot;

/** { preference: "system"|"light"|"dark", mode: "light"|"dark" } */
export function useColorMode() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/** Punto de origen de la animación a partir de un evento de clic (o el centro del botón con teclado). */
export function originFromEvent(e) {
  if (e?.clientX || e?.clientY) return { x: e.clientX, y: e.clientY };
  const r = e?.currentTarget?.getBoundingClientRect?.();
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined;
}
