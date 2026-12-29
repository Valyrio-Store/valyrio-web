import { useNavigate } from "react-router-dom";
import StoreSettings from "../components/store-settings";
import ProfileSettings from "../components/profile-settings/profile-settings";
import { PageHeader, Panel } from "../components/ui";
import { originFromEvent, setColorPreference, useColorMode } from "../../lib/color-mode";

const MODES = [
  { id: "system", label: "Sistema" },
  { id: "light", label: "Claro" },
  { id: "dark", label: "Oscuro" },
];

/** Apariencia del panel y de la tienda (se guarda en este navegador). */
function Appearance() {
  const { preference } = useColorMode();
  return (
    <Panel title="Apariencia" style={{ marginBlockEnd: "1.25rem" }}>
      <div className="adm-row" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
        <p className="muted" style={{ margin: 0 }}>
          Modo de color del panel y de la tienda. «Sistema» sigue la configuración de tu dispositivo.
        </p>
        <div className="adm-seg" role="group" aria-label="Modo de color">
          {MODES.map((m) => (
            <button key={m.id} type="button" aria-pressed={preference === m.id} onClick={(e) => setColorPreference(m.id, originFromEvent(e))}>
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </Panel>
  );
}

/** Vuelve a mostrar la animación de bienvenida (útil para pruebas o para enseñarla). */
function WelcomeReplay() {
  const navigate = useNavigate();
  return (
    <Panel title="Bienvenida" style={{ marginBlockEnd: "1.25rem" }}>
      <div className="adm-row" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
        <p className="muted" style={{ margin: 0 }}>
          La pantalla de bienvenida se muestra solo la primera vez que entras al panel en este navegador.
        </p>
        <button type="button" className="adm-btn" onClick={() => navigate("/admin?welcome=1")}>
          Ver bienvenida otra vez
        </button>
      </div>
    </Panel>
  );
}

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Ajustes" subtitle="Tu perfil, la seguridad de la cuenta, la apariencia del panel y los valores de la tienda." />
      <ProfileSettings
        store={<StoreSettings />}
        preferences={
          <>
            <Appearance />
            <WelcomeReplay />
          </>
        }
      />
    </>
  );
}
