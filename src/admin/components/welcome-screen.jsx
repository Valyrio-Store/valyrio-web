import { useCallback, useEffect, useRef, useState } from "react";
import { LogoMark } from "../../store/components/layout/logo";

/**
 * Bienvenida del panel: se muestra la primera vez que se entra al admin en este navegador.
 *
 * - Se guarda en localStorage (WELCOME_KEY). Para volver a verla: Ajustes → «Ver bienvenida»,
 *   abrir /admin?bienvenida=1, o borrar la clave en DevTools.
 * - Se puede saltar con clic, Enter, Espacio o Esc.
 * - Con prefers-reduced-motion se ve un fundido simple, sin desplazamientos.
 */
export const WELCOME_KEY = "valyrio-admin-welcome";

export const shouldShowWelcome = () => {
  try {
    if (new URLSearchParams(window.location.search).has("bienvenida")) return true;
    return !localStorage.getItem(WELCOME_KEY);
  } catch {
    return false;
  }
};
export const markWelcomeSeen = () => {
  try {
    localStorage.setItem(WELCOME_KEY, new Date().toISOString());
  } catch {
    /* modo privado: no pasa nada, solo se vuelve a ver */
  }
};

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 19) return "Buenas tardes";
  return "Buenas noches";
};

const HOLD = 2600; // ms visibles antes de salir
const EXIT = 550; // ms de la animación de salida (igual que en admin.css)

export default function WelcomeScreen({ name, ready = true, onLeave, onDone }) {
  const [leaving, setLeaving] = useState(false);
  const done = useRef(false);

  const leave = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setLeaving(true);
    onLeave?.(); // el panel empieza a contar mientras la bienvenida se desvanece
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    setTimeout(onDone, reduce ? 200 : EXIT);
  }, [onDone, onLeave]);

  // El reloj arranca cuando ya tenemos el nombre (o se rindió esperando el perfil).
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(leave, HOLD);
    return () => clearTimeout(t);
  }, [ready, leave]);

  useEffect(() => {
    const onKey = (e) => {
      if (["Escape", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        leave();
      }
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [leave]);

  const first = (name || "").trim().split(/\s+/)[0];

  return (
    <div
      className="adm-welcome"
      data-leaving={leaving || undefined}
      data-ready={ready || undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Bienvenida al panel"
      onClick={leave}
    >
      <div className="adm-welcome__glow" aria-hidden="true" />

      <div className="adm-welcome__content">
        <div className="adm-welcome__logo">
          <LogoMark size={76} />
          <span className="adm-welcome__ring" aria-hidden="true" />
        </div>

        {ready && (
          <>
            <p className="adm-welcome__eyebrow">{greeting()}</p>
            <h1 className="adm-welcome__title">
              <span className="adm-welcome__line">
                <span style={{ "--d": "0ms" }}>Bienvenido{first ? "," : ""}</span>
              </span>
              {first && (
                <span className="adm-welcome__line">
                  <span className="adm-welcome__name" style={{ "--d": "110ms" }}>
                    {first}
                  </span>
                </span>
              )}
            </h1>
            <p className="adm-welcome__sub">Preparando tu panel de Valyrio Plus</p>
            <div className="adm-welcome__bar" aria-hidden="true">
              <span style={{ animationDuration: `${HOLD}ms` }} />
            </div>
          </>
        )}
      </div>

      <button type="button" className="adm-welcome__skip" onClick={leave}>
        Saltar
      </button>
    </div>
  );
}
