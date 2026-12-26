import { defaultAvatar } from "../../../lib/default-avatar";
import { amountOf } from "../../lib/format";
import { isPaid } from "../../lib/orders";

export const fullName = (u) => `${u.nombres ?? ""} ${u.apellidos ?? ""}`.trim();
export const avatarSrc = (u) =>
  u.imagenPerfil
    ? u.imagenPerfil.startsWith("http") || u.imagenPerfil.startsWith("/")
      ? u.imagenPerfil
      : `${import.meta.env.VITE_API_URL}/user/file/${u.imagenPerfil}`
    : defaultAvatar(u.roleId);
export const isAdmin = (u) => /admin/i.test(u.rol);
export const isCourier = (u) => /courier/i.test(u.rol);
export const roleLabel = (u) => (isAdmin(u) ? "Administrador" : isCourier(u) ? "Motorizado" : "Cliente");
export const isActive = (u) => u.estado === "Activo";
/** Link de WhatsApp al cliente (asume Nicaragua, +505, si el número no trae código) con un saludo ya escrito. */
export const waLink = (tel, nombre) => {
  const number = String(tel).replace(/\D/g, "").replace(/^(?!505)/, "505");
  const saludo = `Hola${nombre ? ` ${String(nombre).split(" ")[0]}` : ""}, te escribimos de Valyrio Plus. `;
  return `https://wa.me/${number}?text=${encodeURIComponent(saludo)}`;
};

/** Total comprado por cliente (nombre → monto), solo con órdenes completadas. */
export function spentByCustomer(orders) {
  const map = new Map();
  (orders ?? []).filter(isPaid).forEach((o) => map.set(o.cliente, (map.get(o.cliente) ?? 0) + amountOf(o)));
  return map;
}

export function userKpis(users, gasto) {
  const list = users ?? [];
  const clientes = list.filter((u) => !isAdmin(u) && !isCourier(u));
  return {
    clientes: clientes.length,
    conCompra: clientes.filter((u) => (u.montoTotalOrdenes ?? gasto.get(fullName(u))) > 0).length,
    activos: list.filter(isActive).length,
    semana: list.filter((u) => u.ultimoAcceso && Date.now() - new Date(u.ultimoAcceso) < 7 * 864e5).length,
  };
}
