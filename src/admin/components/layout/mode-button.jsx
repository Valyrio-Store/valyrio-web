import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import { originFromEvent, toggleColorMode, useColorMode } from "../../../lib/color-mode";

/** Alterna claro / oscuro. El ícono muestra el modo al que vas a cambiar. */
export default function ModeButton() {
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
