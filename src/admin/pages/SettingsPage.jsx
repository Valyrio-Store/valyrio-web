import Ajustes from "../../Components/admin/Ajustes";
import { PageHeader, Panel } from "../components/ui";
import { originFromEvent, setColorPreference, useColorMode } from "../../lib/colorMode";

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

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Ajustes" subtitle="Tu perfil de administrador, la apariencia y la seguridad de la cuenta." />
      <Appearance />
      <Ajustes />
    </>
  );
}
