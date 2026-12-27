import SpaceDashboardOutlinedIcon from "@mui/icons-material/SpaceDashboardOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import CheckroomOutlinedIcon from "@mui/icons-material/CheckroomOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";

import { USE_MOCK } from "../../../config/app";

/** Menú lateral del panel. `badge` apunta a un contador de useNavBadges. */
export const NAV = [
  { group: null, items: [{ to: "/admin", label: "Resumen", icon: <SpaceDashboardOutlinedIcon />, end: true }] },
  {
    group: "Ventas",
    items: [
      { to: "/admin/orders", label: "Órdenes", icon: <ReceiptLongOutlinedIcon /> },
      // Los encargos de camisetas aún no existen en la API real.
      ...(USE_MOCK ? [{ to: "/admin/custom-orders", label: "Encargos", icon: <CheckroomOutlinedIcon />, badge: "encargos" }] : []),
    ],
  },
  { group: "Catálogo", items: [{ to: "/admin/products", label: "Productos", icon: <Inventory2OutlinedIcon />, badge: "stock" }] },
  // Las zonas de envío viven en la API real; en modo mock no existen.
  ...(USE_MOCK ? [] : [{ group: "Entregas", items: [{ to: "/admin/shipping", label: "Envíos", icon: <LocalShippingOutlinedIcon /> }] }]),
  // Los correos se editan en la API real; en modo mock no existen.
  ...(USE_MOCK ? [] : [{ group: "Comunicación", items: [{ to: "/admin/emails", label: "Correos", icon: <MailOutlineIcon /> }] }]),
  {
    group: "Cuenta",
    items: [
      { to: "/admin/users", label: "Usuarios", icon: <PeopleAltOutlinedIcon /> },
      { to: "/admin/settings", label: "Ajustes", icon: <SettingsOutlinedIcon /> },
    ],
  },
];
