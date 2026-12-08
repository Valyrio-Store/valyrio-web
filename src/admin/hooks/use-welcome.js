import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { markWelcomeSeen, shouldShowWelcome } from "../components/welcome-screen";

/**
 * Pantalla de bienvenida: se muestra la primera vez (y con ?welcome=1, para pruebas).
 * `intro` sigue en true mientras tapa el panel; `welcome` hasta que termina de desvanecerse.
 */
export function useWelcome() {
  const [welcome, setWelcome] = useState(shouldShowWelcome);
  const [intro, setIntro] = useState(welcome);
  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  // Primera visita: se marca como vista al mostrarse. ?welcome=1 la fuerza (para pruebas).
  useEffect(() => {
    const params = new URLSearchParams(search);
    if (params.has("welcome")) {
      setWelcome(true);
      setIntro(true);
      params.delete("welcome");
      navigate({ pathname, search: params.toString() }, { replace: true });
    }
  }, [search, pathname, navigate]);
  useEffect(() => {
    if (welcome) markWelcomeSeen();
  }, [welcome]);

  const endIntro = useCallback(() => setIntro(false), []);
  const endWelcome = useCallback(() => setWelcome(false), []);
  return { welcome, intro, endIntro, endWelcome };
}
