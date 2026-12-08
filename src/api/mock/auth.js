import { delay, db, ADMIN_ID, CURRENT_CUSTOMER_ID } from "./db";

/** Login mock: cualquier contraseña sirve. Un correo que contenga "admin" entra como administrador. */
export const login = async (correo) => {
  await delay(400);
  const isAdmin = /admin/i.test(correo);
  return {
    token: "mock-token",
    userId: isAdmin ? ADMIN_ID : CURRENT_CUSTOMER_ID,
    rol: isAdmin ? 1 : 2,
    carritoId: 1,
  };
};

export const register = async (nombres, apellidos, correo, direccion) => {
  await delay(500);
  const id = db.users.length + 1;
  db.users.push({
    usuario_pk: id,
    correo,
    telefono: null,
    rol: "User",
    estado: "Activo",
    ultimoAcceso: new Date().toISOString(),
    persona: { persona_pk: id, nombres, apellidos, direccion, imagenPerfil: null },
  });
  return { message: "Usuario registrado correctamente" };
};

export const loginWithGoogle = async () => login("cliente@correo.com");
export const forgotPassword = async () => {
  await delay(500);
  return { message: "Correo enviado" };
};
export const resetPassword = async () => {
  await delay(500);
  return { message: "Contraseña actualizada" };
};
