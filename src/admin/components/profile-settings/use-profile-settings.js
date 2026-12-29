import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { emailError, nameError, phoneError } from "../../../lib/validators";
import { getProfile, updateProfile } from "../../../api/profile";
import { forgotPassword } from "../../../api/auth";

const EMPTY_PROFILE = { nombres: "", apellidos: "", correo: "", direccion: "", imagen: "", telefono: "", rol: "" };

/** Perfil de la API → campos del formulario. */
const toForm = (data) => ({
  nombres: data?.persona?.nombres ?? "",
  apellidos: data?.persona?.apellidos ?? "",
  correo: data?.correo ?? "",
  direccion: data?.persona?.direccion ?? "",
  rol: data?.rol?.descripcion ?? "",
  telefono: data?.persona?.telefono ?? "",
  imagen: data?.persona?.imagenPerfil ?? "",
});

/** Foto de perfil: vista previa local, URL completa o archivo servido por la API. */
export const avatarSrc = (preview, imagen) => preview || imagen || undefined; // la API ya devuelve la URL completa

/** Datos, edición, foto, recuperación de contraseña y mensajes del perfil del administrador. */
export function useProfileSettings() {
  const [editable, setEditable] = useState(false);
  const [formData, setFormData] = useState(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  const showMessage = (message, type = "success") => (type === "error" ? toast.error(message) : toast.success(message));

  const getUser = async () => {
    try {
      setFormData(toForm(await getProfile()));
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUser();
  }, []);

  const setField = (key) => (e) => {
    setFormData({ ...formData, [key]: e.target.value });
    if (errors[key]) setErrors({ ...errors, [key]: "" });
  };

  const validate = () => {
    const found = {
      nombres: nameError(formData.nombres, "Nombres"),
      apellidos: nameError(formData.apellidos, "Apellidos"),
      correo: emailError(formData.correo),
      telefono: phoneError(formData.telefono),
      direccion: formData.direccion.length > 255 ? "La dirección admite hasta 255 caracteres." : "",
    };
    setErrors(found);
    return !Object.values(found).some(Boolean);
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file); // Guarda el archivo
      setImageUrl(URL.createObjectURL(file)); // Muestra vista previa
    }
  };

  const uploadImage = async () => {
    if (!selectedFile) return;
    const { nombres, apellidos, correo, direccion, telefono } = formData;
    setSaving(true);
    try {
      await updateProfile({ nombres, apellidos, correo, direccion, telefono, imagen: selectedFile });
      setSelectedFile(null);
      setImageUrl(null);
      showMessage("Foto actualizada correctamente");
      await getUser();
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const sendRecoveryEmail = async () => {
    if (!formData.correo) return showMessage("Tu cuenta no tiene correo.", "error");
    setSendingReset(true);
    try {
      // Pasa por la fachada: con VITE_USE_MOCK usa el mock, si no la API real.
      await forgotPassword(formData.correo);
      showMessage("Te enviamos un correo para cambiar la contraseña.");
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setSendingReset(false);
    }
  };

  const save = async (e) => {
    e?.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await updateProfile(formData);
      showMessage("Datos actualizados correctamente");
      setEditable(false);
      await getUser();
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleEditable = () => {
    if (editable) {
      setErrors({});
      getUser(); // descarta lo escrito y vuelve a los datos guardados
    }
    setEditable(!editable);
  };

  return {
    formData, loading, editable, saving, sendingReset, errors, toggleEditable, setField,
    fileInputRef, imageUrl, selectedFile, handleImageChange, uploadImage, sendRecoveryEmail, save,
  };
}
