import { Box, Typography } from "@mui/material";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import { headerButtonSx } from "./styles";

function HeaderButton({ variant, icon: Icon, weight, ml, onClick, children }) {
  return (
    <Box ml={ml} mt={{ xs: 2, sm: 0 }} sx={headerButtonSx[variant]} onClick={onClick}>
      <Typography sx={{ fontSize: 15, display: "flex", alignItems: "center" }} fontWeight={weight}>
        <Icon sx={{ fontSize: 15, mr: 1 }} />
        {children}
      </Typography>
    </Box>
  );
}

/** Título "Información Personal" con los botones Editar / Ir a mi tienda. */
export default function ProfileHeader({ editable, onToggleEdit, onGoToStore }) {
  return (
    <Box display="flex" alignItems={{ xs: "flex-start", sm: "center" }} flexDirection={{ xs: "column", sm: "row" }} gap={2}>
      {" "}
      <Typography variant="h5" sx={{ fontWeight: 600, display: "flex", alignItems: "center", gap: 1 }}>
        <PersonOutlineOutlinedIcon sx={{ color: "var(--a-text)" }} />
        Información Personal
      </Typography>
      <HeaderButton variant="outline" icon={EditOutlinedIcon} weight={500} ml={{ xs: 0, sm: 38 }} onClick={onToggleEdit}>
        {editable ? "Cancelar" : "Editar"}
      </HeaderButton>
      <HeaderButton variant="primary" icon={StorefrontOutlinedIcon} weight={400} ml={{ xs: 0, sm: 2 }} onClick={onGoToStore}>
        Ir a mi tienda
      </HeaderButton>
    </Box>
  );
}
