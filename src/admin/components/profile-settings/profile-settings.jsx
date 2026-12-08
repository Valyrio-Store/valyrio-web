import { Alert, Box, Button, Divider, Snackbar, Typography } from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LocalPhoneOutlinedIcon from "@mui/icons-material/LocalPhoneOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { PulseLoader } from "react-spinners";
import ProfileHeader from "./profile-header";
import AvatarPicker from "./avatar-picker";
import ProfileField from "./profile-field";
import SecurityCard from "./security-card";
import { avatarSrc, useProfileSettings } from "./use-profile-settings";
import { cardSx } from "./styles";

/** Perfil del administrador: datos personales, foto, contacto y seguridad. */
export const ProfileSettings = () => {
  const p = useProfileSettings();
  const { formData, editable } = p;

  return (
    <Box flex={1} display="flex" flexDirection="column" sx={{ width: "auto" }}>
      <Box width="100%">
        <Box sx={cardSx}>
          <ProfileHeader editable={editable} onToggleEdit={p.toggleEditable} onGoToStore={p.goToStore} />

          <Divider sx={{ mt: 2 }} />

          {p.loading ? (
            <Box display="flex" flexDirection="column" alignItems="center" py={4}>
              <PulseLoader color="var(--a-text)" />
              <Typography variant="body2" mt={2}>
                Cargando usuario...
              </Typography>
            </Box>
          ) : (
            <>
              <Box display="flex" gap={3} mt={4} flexDirection={{ xs: "column", sm: "row" }} alignItems={{ xs: "center", sm: "flex-start" }}>
                {" "}
                <AvatarPicker
                  src={avatarSrc(p.imageUrl, formData?.imagen)}
                  initial={formData?.nombres?.[0]}
                  inputRef={p.fileInputRef}
                  onPick={p.pickImage}
                  onChange={p.handleImageChange}
                  showSave={Boolean(p.selectedFile)}
                  onSave={p.uploadImage}
                />
                {/* Datos personales */}
                <Box display="flex" flexDirection="column" gap={2} flex={1} width={{ xs: "100%", sm: "auto" }}>
                  <Box display="flex" gap={2}>
                    <Box flex={1}>
                      <ProfileField label="Nombres" value={formData?.nombres} onChange={p.setField("nombres")} disabled={!editable} />
                    </Box>
                    <Box flex={1}>
                      <ProfileField label="Apellidos" value={formData?.apellidos} onChange={p.setField("apellidos")} disabled={!editable} />
                    </Box>
                  </Box>
                  <Box>
                    <ProfileField label="Rol" value={formData?.rol} disabled />
                  </Box>
                </Box>
              </Box>

              <Divider sx={{ mt: 2 }} />

              {/* Contacto y dirección */}
              <Box mt={2}>
                <Box display="flex" gap={3}>
                  <Box flex={1}>
                    <ProfileField
                      label="Email"
                      icon={<EmailOutlinedIcon sx={{ color: "var(--a-text)", mr: 1 }} />}
                      value={formData?.correo}
                      onChange={p.setField("correo")}
                      disabled={!editable}
                      sx={{ mb: 2 }}
                    />
                  </Box>
                  <Box flex={1}>
                    <ProfileField
                      label="Teléfono"
                      icon={<LocalPhoneOutlinedIcon sx={{ mr: 1 }} />}
                      value={formData?.telefono}
                      onChange={p.setField("telefono")}
                      disabled={!editable}
                      sx={{ mb: 2 }}
                    />
                  </Box>
                </Box>

                <ProfileField
                  label="Dirección"
                  icon={<LocationOnOutlinedIcon sx={{ mr: 1 }} />}
                  value={formData?.direccion}
                  onChange={p.setField("direccion")}
                  disabled={!editable}
                  multiline
                  name="direccion"
                  minRows={3}
                  sx={{ mb: 2 }}
                />
                {editable && (
                  <Box display="flex" justifyContent="flex-end" mt={2}>
                    <Button variant="contained" type="submit" onClick={p.save} sx={{ backgroundColor: "var(--a-primary)", textTransform: "none" }}>
                      Guardar cambios
                    </Button>
                  </Box>
                )}
              </Box>
            </>
          )}
        </Box>

        <SecurityCard onSendRecoveryEmail={p.sendRecoveryEmail} />
      </Box>

      <Snackbar sx={{ mt: 8 }} open={p.notice.open} autoHideDuration={6000} onClose={p.closeMessage} anchorOrigin={{ vertical: "top", horizontal: "right" }}>
        <Alert onClose={p.closeMessage} severity={p.notice.type} sx={{ width: "100%" }}>
          {p.notice.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProfileSettings;
