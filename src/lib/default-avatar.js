/** Foto genérica según el rol (1 admin, 3 motorizado, el resto cliente); archivos propios en /public/avatars. */
export const defaultAvatar = (roleId) =>
  `/avatars/${roleId === 1 ? "admin" : roleId === 3 ? "courier" : "customer"}.svg`;
