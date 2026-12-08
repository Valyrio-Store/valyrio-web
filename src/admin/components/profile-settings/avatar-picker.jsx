import { Avatar, Box, Button, IconButton } from "@mui/material";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";

/** Foto de perfil con botón de cámara; al elegir una nueva aparece "Guardar imagen". */
export default function AvatarPicker({ src, initial, inputRef, onPick, onChange, showSave, onSave }) {
  return (
    <Box display="flex" flexDirection="column" alignItems="center" width={{ xs: "100%", sm: "auto" }}>
      <Box position="relative" sx={{ width: 130, height: 130, cursor: "pointer" }} onClick={onPick}>
        <Avatar sx={{ width: 130, height: 130 }} src={src}>
          {initial}
        </Avatar>
        <IconButton
          sx={{
            position: "absolute",
            bottom: 0,
            right: 0,
            backgroundColor: "var(--a-primary)",
            color: "var(--a-on-primary)",
            border: "2px solid white",
            "&:hover": { backgroundColor: "var(--a-primary-hover)" },
          }}
          size="small"
        >
          <PhotoCameraIcon fontSize="small" />
        </IconButton>
        <input type="file" accept="image/*" ref={inputRef} onChange={onChange} style={{ display: "none" }} />
      </Box>

      <Box sx={{ height: 40, mt: 1 }}>
        {showSave && (
          <Button
            onClick={onSave}
            sx={{
              backgroundColor: "var(--a-primary)",
              color: "var(--a-on-primary)",
              textTransform: "none",
              fontSize: "0.85rem",
              px: 2,
              "&:hover": { backgroundColor: "var(--a-primary-hover)" },
            }}
            size="small"
          >
            Guardar imagen
          </Button>
        )}
      </Box>
    </Box>
  );
}
