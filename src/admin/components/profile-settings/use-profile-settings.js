import { useContext, useEffect, useRef, useState } from "react";
import { phoneError } from "../../../lib/validators";
import { useNavigate } from "react-router-dom";
import { getProfile, updateProfile } from "../../../api/profile";
import { forgotPassword } from "../../../api/auth";
import { AuthContext } from "../../../auth/auth-context";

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
export const avatarSrc = (preview, imagen) =>
  preview ? preview : imagen ? (imagen.startsWith("https://") ? imagen : `http://localhost:3000/api/user/file/${imagen}`) : undefined;

/** Datos, edición, foto, recuperación de contraseña y mensajes del perfil del administrador. */
export function useProfileSettings() {
  const [editable, setEditable] = useState(false);
  const [formData, setFormData] = useState(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [notice, setNotice] = useState({ open: false, message: "", type: "success" });
  const { changeRole } = useContext(AuthContext);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const showMessage = (message, type = "success") => setNotice({ open: true, message, type });
  const closeMessage = () => setNotice((n) => ({ ...n, open: false }));

  const getUser = async () => {
    const data = await getProfile();
    setFormData(toForm(data));
    setLoading(false);
  };

  useEffect(() => {
    getUser();
  }, []);

  const setField = (key) => (e) => setFormData({ ...formData, [key]: e.target.value });

  const pickImage = () => fileInputRef.current.click();

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file); // Guarda el archivo
      setImageUrl(URL.createObjectURL(file)); // Muestra vista previa
    }
  };

  const uploadImage = async () => {
    if (!selectedFile) return;
    const { nombres, apellidos, correo, direccion, rol, telefono } = formData;
    try {
      await updateProfile({ nombres, apellidos, correo, direccion, rol, telefono, imagen: selectedFile });
      setSelectedFile(null);
      setImageUrl(null);
      showMessage("Imagen actualizada correctamente", "success");
      await getUser(); // Refresca datos
    } catch (error) {
      console.error("Error al subir imagen", error);
    }
  };

  const sendRecoveryEmail = async () => {
    if (!formData.correo) {
      showMessage("Por favor ingresa tu correo", "error");
      return;
    }
    try {
      // Pasa por la fachada: con VITE_USE_MOCK usa el mock, si no la API real.
      await forgotPassword(formData.correo);
      showMessage("Se te ha enviado un correo electrónico para cambiar la contraseña", "success");
    } catch (error) {
      showMessage(error.message, "error");
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const phoneMsg = phoneError(formData.telefono);
    if (phoneMsg) {
      showMessage(phoneMsg, "error");
      return;
    }
    try {
      await updateProfile(formData);
      showMessage("Usuario actualizado correctamente", "success");
      setEditable(false);
    } catch (error) {
      showMessage(error.message, "error");
      console.error("Error al actualizar:", error.message);
    }
  };

  const goToStore = () => {
    changeRole(2);
    navigate("/");
  };

  return {
    formData, loading, editable, toggleEditable: () => setEditable(!editable), setField,
    fileInputRef, imageUrl, selectedFile, pickImage, handleImageChange, uploadImage,
    sendRecoveryEmail, save, goToStore, notice, closeMessage,
  };
}
