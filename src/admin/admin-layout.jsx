import { Suspense, useContext, useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { CssBaseline, LinearProgress } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import { AuthContext } from "../auth/auth-context";
import { getAdminTheme } from "./theme";
import { useColorMode } from "../lib/color-mode";
import WelcomeScreen from "./components/welcome-screen";
import AdminTopbar from "./components/layout/admin-topbar";
import AdminSidebar from "./components/layout/admin-sidebar";
import { useNavBadges } from "./hooks/use-nav-badges";
import { useAdminProfile } from "./hooks/use-admin-profile";
import { useWelcome } from "./hooks/use-welcome";
import { ScrollManager } from "../hooks/use-scroll-manager";
import "./admin.css";

const Fallback = () => <LinearProgress color="primary" sx={{ position: "fixed", insetInline: 0, top: 0, zIndex: 2000, height: 2 }} />;

/** Layout del panel: menú lateral, barra superior en móvil, contenido (lazy) y bienvenida. */
export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { logoutUser } = useContext(AuthContext);
  const { mode } = useColorMode();
  const badges = useNavBadges(pathname);
  const { user, name, ready } = useAdminProfile();
  const { welcome, intro, endIntro, endWelcome } = useWelcome();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const logout = () => {
    logoutUser();
    navigate("/");
  };

  return (
    <ThemeProvider theme={getAdminTheme(mode)}>
      <CssBaseline />
      <div className="adm adm-shell">
        <ScrollManager />
        <AdminTopbar menuOpen={open} onOpenMenu={() => setOpen(true)} />
        <div className="adm-scrim" data-open={open || undefined} onClick={() => setOpen(false)} />
        <AdminSidebar open={open} badges={badges} user={user} name={name} onLogout={logout} />
        <main className="adm-main">
          <div className="adm-main__inner">
            <Suspense fallback={<Fallback />}>
              <Outlet context={{ user, intro }} />
            </Suspense>
          </div>
        </main>
      </div>
      {welcome && <WelcomeScreen name={user?.persona?.nombres} ready={ready} onLeave={endIntro} onDone={endWelcome} />}
    </ThemeProvider>
  );
}
