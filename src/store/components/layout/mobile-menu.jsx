import { useContext } from "react";
import { NavLink } from "react-router-dom";
import { AuthContext } from "../../../auth/auth-context";
import { staffLink } from "../../../auth/staff-link";
import { useDialog } from "../../hooks/use-dialog";
import { Icon } from "../ui/icon";
import { ColorModeSelector } from "../ui/color-mode-toggle";
import { COLLECTION_LINKS, NAV_LINKS } from "./nav";
import { BRAND, whatsappLink } from "../../../config/app";
import drawer from "./drawer.module.css";
import styles from "./mobile-menu.module.css";

export function MobileMenu({ open, onClose }) {
  const dialog = useDialog(open, onClose);
  const { isAuthenticated, rol } = useContext(AuthContext);
  const staff = isAuthenticated ? staffLink(rol) : null;
  return (
    <dialog {...dialog} className={`${drawer.drawer} ${drawer.left}`} aria-label="Menú">
      <div className={drawer.head}>
        <h2>Menú</h2>
        <button className={drawer.close} onClick={onClose} aria-label="Cerrar menú">
          <Icon name="close" />
        </button>
      </div>
      <nav className={drawer.body} aria-label="Menú móvil">
        {staff && (
          <NavLink to={staff.to} onClick={onClose} className={styles.staffCard}>
            <span>
              <small>Tu equipo</small>
              {staff.label}
            </span>
            <Icon name="arrowRight" size={20} />
          </NavLink>
        )}
        <ul role="list" className={styles.list}>
          {NAV_LINKS.map((l, i) => (
            <li key={l.to} style={{ "--i": i }}>
              <NavLink to={l.to} end={l.end} onClick={onClose}>
                {l.label}
                <Icon name="arrowRight" size={20} />
              </NavLink>
            </li>
          ))}
        </ul>
        <h3 className={styles.groupTitle}>Colecciones</h3>
        <ul role="list" className={styles.collections}>
          {COLLECTION_LINKS.map((c) => (
            <li key={c.to}>
              <NavLink to={c.to} onClick={onClose}>
                {c.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <h3 className={styles.groupTitle}>Apariencia</h3>
        <ColorModeSelector className={styles.mode} />
        <ul role="list" className={styles.secondary}>
          <li><NavLink to="/account" onClick={onClose}>Mi cuenta</NavLink></li>
          <li><NavLink to="/login" onClick={onClose}>Iniciar sesión</NavLink></li>
        </ul>
      </nav>
      <div className={drawer.foot}>
        <a href={whatsappLink()} target="_blank" rel="noreferrer noopener" className="link-underline" style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
          <Icon name="whatsapp" size={18} /> Escríbenos al {BRAND.phone}
        </a>
        <p className="text-muted" style={{ fontSize: "var(--fs-sm)" }}>{BRAND.store} · {BRAND.city}</p>
      </div>
    </dialog>
  );
}
