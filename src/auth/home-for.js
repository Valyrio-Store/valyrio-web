/** Página de inicio según el rol: 1 admin, 3 motorizado, el resto tienda. */
export const homeFor = (rol) => {
  const r = Number(rol);
  return r === 1 ? "/admin" : r === 3 ? "/courier" : "/";
};
