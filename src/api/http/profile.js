import { Api, unwrap } from "./base-api";

/** Perfil de la API → forma que consumen la tienda y el admin (`persona`, `rol`…). */
const toProfile = (u) => ({
  usuario_pk: u.id,
  correo: u.email,
  telefono: u.phone ?? "",
  rol: { descripcion: u.roleId === 1 ? "Admin" : u.roleId === 3 ? "Courier" : "User" },
  roleId: u.roleId,
  persona: {
    nombres: u.firstName ?? "",
    apellidos: u.lastName ?? "",
    direccion: u.address ?? "",
    imagenPerfil: u.avatarUrl ?? null,
    telefono: u.phone ?? "",
  },
});

export const getProfile = async () => toProfile(unwrap(await Api.get("/me")));

export const updateProfile = async (data) => {
  const form = new FormData();
  if (data.nombres != null) form.append("firstName", data.nombres);
  if (data.apellidos != null) form.append("lastName", data.apellidos);
  if (data.direccion != null) form.append("address", data.direccion);
  if (data.correo) form.append("email", data.correo);
  if (data.telefono) form.append("phone", data.telefono);
  if (data.imagen instanceof File) form.append("avatar", data.imagen);
  const response = await Api.patch("/me", form, { headers: { "Content-Type": "multipart/form-data" } });
  return { message: "Datos actualizados correctamente", usuario: toProfile(unwrap(response)) };
};
