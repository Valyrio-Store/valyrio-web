/**
 * Configuración global de la app.
 *
 * - VITE_USE_MOCK=false   → la capa src/api/*.js usa la API real (src/api/http)
 * - VITE_AUTH_ENABLED=true → se reactivan los guards de rutas (PrivateRoute/PublicRoute); con VITE_USE_MOCK=false siempre están activos
 *
 * Por defecto (sin .env) la app corre 100% con datos mock y sin autenticación.
 */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";
/** Con la API real los guards siempre están activos; solo en modo demo se pueden apagar. */
export const AUTH_ENABLED = !USE_MOCK || import.meta.env.VITE_AUTH_ENABLED === "true";
/**
 * Edición de correos en el panel. Está construida, pero apagada mientras el hosting del API no permita enviar
 * correo (el plan gratis de Render bloquea SMTP). Con VITE_EMAILS_ENABLED=true vuelve a funcionar entera.
 */
/**
 * Recuperar contraseña por correo. Construida pero apagada: depende de poder enviar correo (el plan gratis de
 * Render bloquea SMTP). Con VITE_PASSWORD_RESET_ENABLED=true reaparecen el enlace y las dos páginas.
 */
export const PASSWORD_RESET_ENABLED = import.meta.env.VITE_PASSWORD_RESET_ENABLED === "true";
export const EMAILS_ENABLED = import.meta.env.VITE_EMAILS_ENABLED === "true";

export const BRAND = {
  name: "Valyrio Plus",
  shortName: "Valyrio",
  tagline: "Accesorios que hablan por ti",
  instagramHandle: "valyrio_plus",
  phone: "+505 8145 0473",
  whatsapp: "50581450473",
  store: "Shopping Holic, Altamira",
  city: "Managua, Nicaragua",
  currency: "NIO",
  freeShippingFrom: 1500,
  social: {
    instagram: "https://www.instagram.com/valyrio_plus/",
    whatsapp: "https://wa.me/50581450473",
  },
};

/** Link de WhatsApp con mensaje precargado. */
export const whatsappLink = (text = "¡Hola Valyrio Plus! Quiero más información.") =>
  `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`;
