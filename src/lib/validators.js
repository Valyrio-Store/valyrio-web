/**
 * Reglas de validación compartidas por todos los formularios (tienda y admin).
 * Cada función devuelve el mensaje de error, o "" si el valor es válido.
 * Son las mismas reglas que aplica la API, así el usuario ve el aviso antes de enviar.
 */

export const LIMITS = { name: 100, email: 255, phone: 25, passwordMin: 8, passwordMax: 128 };

export const nameError = (value, label = "Este campo") => {
  const v = String(value ?? "").trim();
  if (!v) return `${label} es obligatorio.`;
  if (v.length > LIMITS.name) return `${label} admite hasta ${LIMITS.name} caracteres.`;
  return "";
};

export const emailError = (value) => {
  const v = String(value ?? "").trim();
  if (!v) return "El correo es obligatorio.";
  if (v.length > LIMITS.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Escribe un correo válido, como nombre@correo.com.";
  return "";
};

/** Teléfono: dígitos con +, espacios, guiones, puntos o paréntesis; de 8 a 15 dígitos. */
export const phoneError = (value, { required = false } = {}) => {
  const v = String(value ?? "").trim();
  if (!v) return required ? "El teléfono es obligatorio." : "";
  if (v.length > LIMITS.phone) return "El teléfono es demasiado largo.";
  if (!/^\+?[\d\s().-]+$/.test(v)) return "Usa solo números (puedes usar +, espacios y guiones).";
  const digits = v.replace(/\D/g, "").length;
  if (digits < 8) return "El teléfono debe tener al menos 8 dígitos.";
  if (digits > 15) return "El teléfono admite hasta 15 dígitos.";
  return "";
};

/** Contraseña nueva: 8 a 128 caracteres, con al menos una letra y un número. */
export const passwordError = (value) => {
  const v = String(value ?? "");
  if (!v) return "La contraseña es obligatoria.";
  if (v.length < LIMITS.passwordMin) return `Mínimo ${LIMITS.passwordMin} caracteres.`;
  if (v.length > LIMITS.passwordMax) return `Máximo ${LIMITS.passwordMax} caracteres.`;
  if (!/[A-Za-z]/.test(v)) return "Incluye al menos una letra.";
  if (!/\d/.test(v)) return "Incluye al menos un número.";
  return "";
};

export const PASSWORD_HINT = "Mínimo 8 caracteres, con letras y números.";

/** Deja solo los errores con mensaje: `{ campo: "mensaje" }`. */
export const compact = (errors) => Object.fromEntries(Object.entries(errors).filter(([, msg]) => msg));
