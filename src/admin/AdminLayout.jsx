import { Suspense, useCallback, useContext, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { CssBaseline, LinearProgress } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import SpaceDashboardOutlinedIcon from "@mui/icons-material/SpaceDashboardOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import CheckroomOutlinedIcon from "@mui/icons-material/CheckroomOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import { AuthContext } from "../Auth/user/context/AuthContext";
import { getProfile } from "../Api/user/profile";
import { getEncargos } from "../Api/user/ordenes";
import { getAllProuducs } from "../Api/user/productsApi";
import { getAdminTheme } from "./theme";
import { originFromEvent, toggleColorMode, useColorMode } from "../lib/colorMode";
import { Avatar, Brand } from "./components/ui";
import WelcomeScreen, { markWelcomeSeen, shouldShowWelcome } from "./components/WelcomeScreen";
import { stockState } from "./lib";
import { ScrollManager } from "../lib/useScrollManager";
import "./admin.css";

const NAV = [
  { group: null, items: [{ to: "/admin", label: "Resumen", icon: <SpaceDashboardOutlinedIcon />, end: true }] },
  {
    group: "Ventas",
    items: [
      { to: "/admin/ordenes", label: "Órdenes", icon: <ReceiptLongOutlinedIcon /> },
      { to: "/admin/encargos", label: "Encargos", icon: <CheckroomOutlinedIcon />, badge: "encargos" },
    ],
  },
  { group: "Catálogo", items: [{ to: "/admin/productos", label: "Productos", icon: <Inventory2OutlinedIcon />, badge: "stock" }] },
  {
    group: "Cuenta",
    items: [
      { to: "/admin/usuarios", label: "Usuarios", icon: <PeopleAltOutlinedIcon /> },
      { to: "/admin/ajustes", label: "Ajustes", icon: <SettingsOutlinedIcon /> },
    ],
  },
];

/** Contadores del menú: encargos listos para entregar y productos con stock bajo o agotados. */
function useBadges(pathname) {
  const [badges, setBadges] = useState({});
  useEffect(() => {
    let alive = true;
    Promise.allSettled([getEncargos(), getAllProuducs()]).then(([enc, prods]) => {
      if (!alive) return;
      setBadges({
        encargos: enc.status === "fulfilled" ? enc.value.ordenes.filter((o) => o.etapa === "listo").length : 0,
        stock: prods.status === "fulfilled" ? prods.value.filter((p) => ["bajo", "agotado"].includes(stockState(p).id)).length : 0,
      });
    });
    return () => {
      alive = false;
    };
  }, [pathname]);
  return badges;
}

/** Alterna claro / oscuro. El ícono muestra el modo al que vas a cambiar. */
function ModeButton() {
  const { mode } = useColorMode();
  const next = mode === "dark" ? "claro" : "oscuro";
  return (
    <button
      type="button"
      className="adm-icon-btn"
      aria-label={`Cambiar a modo ${next}`}
      title={`Modo ${next}`}
      onClick={(e) => toggleColorMode(originFromEvent(e))}
    >
      {mode === "dark" ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
    </button>
  );
}

const Fallback = () => <LinearProgress color="primary" sx={{ position: "fixed", insetInline: 0, top: 0, zIndex: 2000, height: 2 }} />;

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [profileReady, setProfileReady] = useState(false);
  const [welcome, setWelcome] = useState(shouldShowWelcome);
  const [intro, setIntro] = useState(welcome); // true mientras la bienvenida tapa el panel
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { logoutUser } = useContext(AuthContext);
  const badges = useBadges(pathname);
  const { mode } = useColorMode();

  useEffect(() => {
    getProfile()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setProfileReady(true));
    // Si el perfil tarda, la bienvenida arranca igual (sin nombre) para no bloquear el panel.
    const t = setTimeout(() => setProfileReady(true), 1200);
    document.title = "Admin · Valyrio Plus";
    return () => clearTimeout(t);
  }, []);

  // Primera visita: se marca como vista al mostrarse. ?bienvenida=1 la fuerza (para pruebas).
  useEffect(() => {
    const params = new URLSearchParams(search);
    if (params.has("bienvenida")) {
      setWelcome(true);
      setIntro(true);
      params.delete("bienvenida");
      navigate({ pathname, search: params.toString() }, { replace: true });
    }
  }, [search, pathname, navigate]);
  useEffect(() => {
    if (welcome) markWelcomeSeen();
  }, [welcome]);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const endIntro = useCallback(() => setIntro(false), []);
  const endWelcome = useCallback(() => setWelcome(false), []);

  const name = user ? `${user.persona?.nombres ?? ""} ${user.persona?.apellidos ?? ""}`.trim() : "";

  return (
    <ThemeProvider theme={getAdminTheme(mode)}>
      <CssBaseline />
      <div className="adm adm-shell">
        <ScrollManager />
        <div className="adm-topbar">
          <button type="button" className="adm-icon-btn" aria-label="Abrir menú" aria-expanded={open} onClick={() => setOpen(true)}>
            <MenuRoundedIcon />
          </button>
          <Brand size={26} caption="Admin" />
          <span className="adm-topbar__end">
            <ModeButton />
          </span>
        </div>

        <div className="adm-scrim" data-open={open || undefined} onClick={() => setOpen(false)} />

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
                    <li key={it.to}>
                      <NavLink to={it.to} end={it.end}>
                        {it.icon}
                        {it.label}
                        {it.badge && badges[it.badge] > 0 && (
                          <span className="adm-nav__count" aria-label={`${badges[it.badge]} pendientes`}>
                            {badges[it.badge]}
                          </span>
                        )}
                      </NavLink>
                    </li>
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
                <a href="/ManualAdmin.pdf" download="manual-admin.pdf">
                  <HelpOutlineRoundedIcon />
                  Manual de uso
                </a>
              </li>
            </ul>
            </div>
            <div className="adm-user">
              <Avatar src={user?.persona?.imagenPerfil} name={name} />
              <div>
                <b>{name || "…"}</b>
                <span>{user?.correo}</span>
              </div>
              <ModeButton />
              <button
                type="button"
                className="adm-icon-btn"
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
                onClick={() => {
                  logoutUser();
                  navigate("/");
                }}
              >
                <LogoutRoundedIcon />
              </button>
            </div>
          </div>
        </aside>

        <main className="adm-main">
          <div className="adm-main__inner">
            <Suspense fallback={<Fallback />}>
              <Outlet context={{ user, intro }} />
            </Suspense>
          </div>
        </main>
      </div>
      {welcome && <WelcomeScreen name={user?.persona?.nombres} ready={profileReady} onLeave={endIntro} onDone={endWelcome} />}
    </ThemeProvider>
  );
}
