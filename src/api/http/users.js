import { Api, unwrap } from "./base-api";

const ROLE = { 1: "Admin", 2: "User", 3: "Courier" };

/** Usuario de la API → forma que consume el admin (`nombres`, `rol`, `estado`, compras…). */
const toUser = (u) => ({
  usuario_fk: u.id,
  nombres: u.firstName ?? "",
  apellidos: u.lastName ?? "",
  direccion: u.address ?? "",
  imagenPerfil: u.avatarUrl ?? null,
  correo: u.email,
  telefono: u.phone ?? "",
  rol: ROLE[u.roleId] ?? u.role,
  roleId: u.roleId,
  estado: u.status === "active" ? "Activo" : "Inactivo",
  ultimoAcceso: u.lastLoginAt,
  cantidadOrdenes: u.orderCount ?? 0,
  montoTotalOrdenes: Number(u.totalSpentNio ?? 0),
});

export const getUsers = async (filters = {}) => {
  const users = [];
  for (let page = 1; page <= 50; page++) {
    const { data } = await Api.get("/users", { params: { ...filters, page, limit: 100 } });
    users.push(...data.data);
    if (users.length >= data.meta.total || data.data.length === 0) break;
  }
  return { usuarios: users.map(toUser) };
};

export const updateUserStatus = async (estado, userId) => {
  await Api.patch(`/users/${userId}/status`, { status: estado === "Activo" ? "active" : "inactive" });
  return { message: "Estado actualizado correctamente" };
};

/** Cambia el rol de una cuenta (solo admin). `role`: "admin" | "customer" | "courier". */
export const updateUserRole = async (userId, role) => toUser(unwrap(await Api.patch(`/users/${userId}/role`, { role })));

/** Alta de administradores y motorizados (solo admin). `role`: "admin" | "courier". */
export const createUser = async ({ nombres, apellidos, correo, direccion, telefono, contrasena, role, imagen }) => {
  const body = {
    firstName: nombres,
    lastName: apellidos,
    email: correo,
    address: direccion || undefined,
    phone: telefono || undefined,
    password: contrasena,
    role,
  };
  if (!(imagen instanceof File)) return toUser(unwrap(await Api.post("/users", body)));
  // Con foto opcional: multipart, igual que la edición del perfil
  const form = new FormData();
  Object.entries(body).forEach(([k, v]) => v !== undefined && form.append(k, v));
  form.append("avatar", imagen);
  return toUser(unwrap(await Api.post("/users", form, { headers: { "Content-Type": "multipart/form-data" } })));
};
