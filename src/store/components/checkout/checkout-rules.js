import { ENCARGO } from "../../lib/custom-order";

export const PAYMENT = [
  { id: "paypal", label: "PayPal", hint: "Serás redirigido para pagar de forma segura." },
  { id: "tarjeta", label: "Tarjeta de crédito o débito", hint: "Visa, Mastercard, AmEx." },
  { id: "transferencia", label: "Transferencia bancaria", hint: "BAC, Banpro o Lafise. Te enviamos los datos por WhatsApp." },
  { id: "contraentrega", label: "Efectivo contra entrega", hint: "Solo Managua. Pagas al recibir." },
];

export const PLANES = [
  { id: "anticipo", label: `Anticipo del ${ENCARGO.anticipo * 100}%`, hint: "Pagas la mitad del encargo hoy y el resto cuando lo recibas." },
  { id: "completo", label: "Pago completo", hint: "Pagas todo hoy y al recibir no debes nada." },
];

export const validate = (v) => {
  const e = {};
  if (!v.nombre.trim()) e.nombre = "Escribe tu nombre completo.";
  if (!/^\S+@\S+\.\S+$/.test(v.correo)) e.correo = "Escribe un correo válido.";
  if (v.telefono.replace(/\D/g, "").length < 8) e.telefono = "El teléfono debe tener al menos 8 dígitos.";
  if (!v.direccion.trim()) e.direccion = "Necesitamos la dirección de entrega.";
  if (!v.ciudad.trim()) e.ciudad = "Indica la ciudad.";
  return e;
};

/** Datos de contacto y entrega tomados del perfil del cliente. */
export const contactFromProfile = (p) => ({
  nombre: `${p.persona.nombres} ${p.persona.apellidos}`,
  correo: p.correo,
  telefono: p.telefono ?? "",
  direccion: p.persona.direccion ?? "",
});
