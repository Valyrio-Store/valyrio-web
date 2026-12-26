import { Link, NavLink } from "react-router-dom";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { defaultAvatar } from "../../../lib/default-avatar";
import { Avatar, Brand } from "../ui";
import ModeButton from "./mode-button";
import { NAV } from "./nav-items";

function NavItem({ item, count }) {
  return (
    <li>
      <NavLink to={item.to} end={item.end}>
        {item.icon}
        {item.label}
        {item.soon && <span className="adm-nav__soon">Pronto</span>}
        {item.badge && count > 0 && (
          <span className="adm-nav__count" aria-label={`${count} pendientes`}>
            {count}
          </span>
        )}
      </NavLink>
    </li>
  );
}

function UserCard({ user, name, onLogout }) {
  return (
    <div className="adm-user">
      <Avatar src={user?.persona?.imagenPerfil || defaultAvatar(user?.roleId)} name={name} />
      <div>
        <b>{name || "…"}</b>
        <span>{user?.correo}</span>
      </div>
      <ModeButton />
      <button type="button" className="adm-icon-btn" aria-label="Cerrar sesión" title="Cerrar sesión" onClick={onLogout}>
        <LogoutRoundedIcon />
      </button>
    </div>
  );
}

/** Menú lateral: secciones con contadores, enlaces a la tienda y al manual, y el usuario. */
export default function AdminSidebar({ open, badges, user, name, onLogout }) {
  return (
    <aside className="adm-side" data-open={open || undefined} aria-label="Menú del panel">
      <Link to="/admin" className="adm-brand">
        <Brand />
      </Link>
      <nav className="adm-nav">
        {NAV.map((g, i) => (
          <div key={i}>
            {g.group && <h2>{g.group}</h2>}
            <ul>
              {g.items.map((it) => (
                <NavItem key={it.to} item={it} count={badges[it.badge]} />
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="adm-side__foot">
        <div className="adm-nav" style={{ padding: 0, flex: "none" }}>
          <ul>
            <li>
              <a href="/">
                <StorefrontOutlinedIcon />
                Ver tienda
              </a>
            </li>
            <li>
              <a href="/admin-manual.pdf" download="manual-admin.pdf">
                <HelpOutlineRoundedIcon />
                Manual de uso
              </a>
            </li>
          </ul>
        </div>
        <UserCard user={user} name={name} onLogout={onLogout} />
      </div>
    </aside>
  );
}
