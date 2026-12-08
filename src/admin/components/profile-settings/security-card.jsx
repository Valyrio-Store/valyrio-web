import { Box, Button, Typography } from "@mui/material";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import { cardSx } from "./styles";

/** Tarjeta de seguridad: envía el correo para cambiar la contraseña. */
export default function SecurityCard({ onSendRecoveryEmail }) {
  return (
    <Box sx={{ mt: 2, ...cardSx }}>
      <Typography variant="h6" display="flex" alignItems="center">
        <ShieldOutlinedIcon />
        Seguridad
      </Typography>

      <Box>
        <Typography>Haz click en el botón para cambiar tu contraseña</Typography>
        <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
          <Button variant="contained" sx={{ backgroundColor: "var(--a-primary)" }} onClick={onSendRecoveryEmail}>
            Enviar correo de recuperación
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
