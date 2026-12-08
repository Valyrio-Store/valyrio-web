import { db, delay, clone } from "./db";

export const getUsers = async () => {
  await delay();
  return {
    usuarios: db.users.map((u) => {
      const ordenes = db.orders.filter((o) => o.usuario_fk === u.usuario_pk);
      return {
        ...clone(u.persona),
        usuario_fk: u.usuario_pk,
        rol: u.rol,
        estado: u.estado,
        correo: u.correo,
        telefono: u.telefono,
        ultimoAcceso: u.ultimoAcceso,
        cantidadOrdenes: ordenes.length,
        montoTotalOrdenes: ordenes.reduce((s, o) => s + o.total, 0),
      };
    }),
  };
};

export const updateUserStatus = async (estado, userId) => {
  await delay();
  const user = db.users.find((u) => u.usuario_pk === Number(userId));
  if (user) user.estado = estado;
  return { message: "Estado actualizado correctamente", user: clone(user) };
};
