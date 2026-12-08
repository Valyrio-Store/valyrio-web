import { useEffect, useState } from "react";
import { getProfile } from "../../api/profile";

/**
 * Perfil del administrador para el menú y la bienvenida.
 * `ready` pasa a true al cargar o a los 1.2 s, para que la bienvenida no espere a un perfil lento.
 */
export function useAdminProfile() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    getProfile()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setReady(true));
    // Si el perfil tarda, la bienvenida arranca igual (sin nombre) para no bloquear el panel.
    const t = setTimeout(() => setReady(true), 1200);
    document.title = "Admin · Valyrio Plus";
    return () => clearTimeout(t);
  }, []);

  const name = user ? `${user.persona?.nombres ?? ""} ${user.persona?.apellidos ?? ""}`.trim() : "";
  return { user, name, ready };
}
