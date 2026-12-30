/** Acceso directo a su pantalla de trabajo para quien no es cliente: 1 admin, 3 motorizado. */
export const staffLink = (rol) => {
  const r = Number(rol);
  return r === 1 ? { to: "/admin", label: "Panel de administración" } : r === 3 ? { to: "/courier", label: "Mis entregas" } : null;
};
