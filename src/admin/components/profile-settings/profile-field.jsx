import { TextField, Typography } from "@mui/material";

/**
 * Etiqueta + TextField del perfil. Con `icon`, la etiqueta lleva el ícono a la izquierda
 * (bloque de contacto); sin él es una etiqueta simple (datos personales).
 */
export default function ProfileField({ label, icon, value, onChange, disabled, ...props }) {
  return (
    <>
      {icon ? (
        <Typography fontSize={15} display="flex" alignItems="center" mb={0.5}>
          {icon}
          {label}
        </Typography>
      ) : (
        <Typography fontSize={15}>{label}</Typography>
      )}
      <TextField value={value || ""} size="small" fullWidth onChange={onChange} InputProps={{ disabled }} {...props} />
    </>
  );
}
