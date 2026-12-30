import { Api, unwrap } from "./base-api";

/** La UI usa `rol` y `carritoId`; la API devuelve `roleId` y `cartId`. */
const toSession = ({ token, userId, roleId, cartId }) => ({ token, userId, rol: roleId, carritoId: cartId });

export const login = async (correo, contrasena) =>
  toSession(unwrap(await Api.post("/auth/login", { email: correo, password: contrasena })));

export const register = async (nombres, apellidos, correo, direccion, contrasena, telefono) =>
  toSession(
    unwrap(
      await Api.post("/auth/register", {
        firstName: nombres,
        lastName: apellidos,
        email: correo,
        address: direccion,
        phone: telefono,
        password: contrasena,
      })
    )
  );

/** `credential` es el ID token que entrega Google Identity Services. */
export const loginWithGoogle = async (credential) =>
  toSession(unwrap(await Api.post("/auth/google", { idToken: credential })));

export const forgotPassword = async (correo) => {
  await Api.post("/auth/forgot-password", { email: correo });
};

export const resetPassword = async (token, newPassword) => {
  await Api.post("/auth/reset-password", { token, newPassword });
};
