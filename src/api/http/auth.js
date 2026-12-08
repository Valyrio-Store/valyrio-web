import { Api } from "./base-api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const login = async (correo, contrasena) => {
  try {
    const response = await Api.post("/auth/login", {
      correo,
      contrasena,
    });

    console.log("Login exitoso:", response.data);
    // toast.info("Inicio de sesión exitoso", {
    //   position: "top-right",
    //   autoClose: 3500,
    //   hideProgressBar: false,
    //   closeOnClick: true,
    //   pauseOnHover: true,
    //   draggable: true,
    //   theme: "dark",
    //   style: { backgroundColor: "black", color: "#fff" }, // Fondo azul, texto blanco
    // });

    return response.data;
  } catch (error) {
    toast.error("Error " + error.response?.data?.error, {
      position: "top-right",
      autoClose: 3500,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: "dark",
    });
    console.error("Error en el login:", error.response?.data || error.message);
    throw error;
  }
};

export const register = async (
  nombres,
  apellidos,
  correo,
  direccion,
  contrasena
) => {
  try {
    const response = await Api.post("/auth/register", {
      nombres,
      apellidos,
      correo,
      direccion,
      contrasena,
    });

    return response.data;
  } catch (error) {
    throw error;
  }
};

const API_URL = import.meta.env.VITE_API_URL;

export const loginWithGoogle = async (credential) => {
  const response = await fetch(`${API_URL}/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: credential }),
  });
  if (!response.ok) throw new Error("No se pudo iniciar sesión con Google");
  return response.json();
};

export const forgotPassword = async (correo) => {
  const response = await fetch(`${API_URL}/auth/forgot-password/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo }),
  });
  if (!response.ok) throw new Error("No se pudo enviar el correo");
  return response.json();
};

export const resetPassword = async (token, nuevaContrasena) => {
  const response = await fetch(`${API_URL}/auth/reset-password/${token}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ newPassword: nuevaContrasena }),
  });
  if (!response.ok) throw new Error("No se pudo restablecer la contraseña");
  return response.json();
};
