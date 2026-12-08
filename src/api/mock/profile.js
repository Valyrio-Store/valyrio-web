import { db, delay, clone, currentUserId, ADMIN_ID } from "./db";

// En /admin se devuelve el perfil del administrador; en la tienda, el cliente demo.
const profileId = () =>
  window.location.pathname.toLowerCase().startsWith("/admin") ? ADMIN_ID : currentUserId();

export const getProfile = async () => {
  await delay(150);
  const u = db.users.find((x) => x.usuario_pk === profileId()) || db.users[0];
  return {
    usuario_pk: u.usuario_pk,
    correo: u.correo,
    telefono: u.telefono,
    rol: { descripcion: u.rol },
    persona: clone({ ...u.persona, telefono: u.telefono }),
  };
};

export const updateUserData = async (data) => {
  await delay();
  const u = db.users.find((x) => x.usuario_pk === profileId());
  if (!u) throw new Error("Usuario no encontrado");
  Object.assign(u.persona, {
    nombres: data.nombres ?? u.persona.nombres,
    apellidos: data.apellidos ?? u.persona.apellidos,
    direccion: data.direccion ?? u.persona.direccion,
    imagenPerfil: data.imagen instanceof File ? URL.createObjectURL(data.imagen) : u.persona.imagenPerfil,
  });
  u.correo = data.correo ?? u.correo;
  u.telefono = data.telefono ?? u.telefono;
  return { message: "Datos actualizados correctamente", usuario: clone(u) };
};
