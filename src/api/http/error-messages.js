/**
 * La API responde sus errores en inglés. Aquí se traducen los que el usuario puede llegar a ver,
 * para que la UI nunca muestre inglés. Lo que no esté aquí se muestra tal cual.
 */
const EXACT = {
  "A courier can only mark an order as out for delivery or delivered": "Un motorizado solo puede marcar un pedido como en camino o entregado.",
  "You can only cancel an order that is waiting for payment": "Tu cuenta no tiene permiso para este cambio. Solo un administrador puede mover el pedido de estado.",
  "Another zone already has that name in that group": "Ya hay otra zona con ese nombre en ese grupo.",
  "Email is already in use": "Ese correo ya está en uso.",
  "Email is already registered": "Ese correo ya está registrado.",
  "Invalid Google token": "No se pudo verificar tu cuenta de Google.",
  "Invalid email or password": "Correo o contraseña incorrectos.",
  "Invalid or expired token": "Tu sesión venció. Inicia sesión de nuevo.",
  "Missing bearer token": "Inicia sesión para continuar.",
  "Password changed, please log in again": "Cambiaste tu contraseña. Inicia sesión de nuevo.",
  "Product is sold out": "El producto está agotado.",
  "The cart is empty": "El carrito está vacío.",
  "The order total is too low to charge": "El total del pedido es muy bajo para cobrarlo.",
  "The order was changed by someone else. Reload it and try again": "Alguien más modificó el pedido. Recárgalo e inténtalo de nuevo.",
  "The user is not an active courier": "Ese usuario no es un motorizado activo.",
  "This email cannot be switched off": "Este correo no se puede desactivar.",
  "You cannot change your own role": "No puedes cambiar tu propio rol.",
  "This courier still has orders to deliver. Reassign them first": "Este motorizado todavía tiene pedidos por entregar. Reasígnalos primero.",
  "You cannot change your own status": "No puedes cambiar tu propio estado.",
  "Request validation failed": "Revisa los datos ingresados.",
  "Internal server error": "Ocurrió un error en el servidor. Inténtalo de nuevo.",
};

const STATUS = {
  pending_payment: "pago pendiente",
  confirmed: "confirmado",
  preparing: "en preparación",
  out_for_delivery: "en camino",
  delivered: "entregado",
  cancelled: "cancelado",
};
const st = (s) => STATUS[s] ?? s;

const PATTERNS = [
  [/^An order that is (\w+) cannot move to (\w+)$/, (_, a, b) => `Un pedido ${st(a)} no puede pasar a ${st(b)}.`],
  [/^An order that is (\w+) cannot get a courier$/, (_, a) => `A un pedido ${st(a)} no se le puede asignar motorizado.`],
  [/^(.+) is sold out$/, (_, n) => `${n} está agotado.`],
  [/^Not enough stock of (.+)\. Review your cart and try again$/, (_, n) => `No hay suficiente stock de ${n}. Revisa tu carrito.`],
  [/^Only (\d+) units available for size (.+)$/, (_, n, s) => `Solo quedan ${n} unidades de la talla ${s}.`],
  [/^Only (\d+) units left of (.+) \((.+)\)$/, (_, n, p, s) => `Solo quedan ${n} unidades de ${p} (${s}).`],
  [/^Size (.+) of (.+) is no longer offered$/, (_, s, p) => `La talla ${s} de ${p} ya no está disponible.`],
  [/^We do not deliver to (.+) (?:right now|yet)$/, (_, z) => `Por ahora no entregamos en ${z}.`],
  [/^"(.+)" already exists in "(.+)"$/, (_, n, g) => `"${n}" ya existe en "${g}".`],
  [/^(Order|Product|Size|User|Payment|Invoice|Shipping zone|Cart item|Email template|Resource) not found$/, (_, w) => `No se encontró: ${{ Order: "el pedido", Product: "el producto", Size: "la talla", User: "el usuario", Payment: "el pago", Invoice: "la factura", "Shipping zone": "la zona de envío", "Cart item": "el artículo del carrito", "Email template": "la plantilla de correo", Resource: "el recurso" }[w]}.`],
];

export function translateApiMessage(message) {
  if (!message) return message;
  if (EXACT[message]) return EXACT[message];
  for (const [re, fn] of PATTERNS) {
    const m = message.match(re);
    if (m) return fn(...m);
  }
  return message;
}
