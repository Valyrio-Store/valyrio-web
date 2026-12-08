import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import { Brand } from "../ui";
import ModeButton from "./mode-button";

/** Barra superior en móvil: abrir menú, marca y modo de color. */
export default function AdminTopbar({ menuOpen, onOpenMenu }) {
  return (
    <div className="adm-topbar">
      <button type="button" className="adm-icon-btn" aria-label="Abrir menú" aria-expanded={menuOpen} onClick={onOpenMenu}>
        <MenuRoundedIcon />
      </button>
      <Brand size={26} caption="Admin" />
      <span className="adm-topbar__end">
        <ModeButton />
      </span>
    </div>
  );
}
