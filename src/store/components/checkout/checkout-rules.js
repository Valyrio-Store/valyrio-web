import { ENCARGO } from "../../lib/custom-order";
import { emailError, phoneError } from "../../../lib/validators";
import { USE_MOCK } from "../../../config/app";

const MOCK_PAYMENT = [
  { id: "paypal", label: "PayPal", hint: "Serás redirigido para pagar de forma segura." },
  { id: "tarjeta", label: "Tarjeta de crédito o débito", hint: "Visa, Mastercard, AmEx." },
  { id: "transferencia", label: "Transferencia bancaria", hint: "BAC, Banpro o Lafise. Te enviamos los datos por WhatsApp." },
  { id: "contraentrega", label: "Efectivo contra entrega", hint: "Solo Managua. Pagas al recibir." },
];

const WHATSAPP_PAYMENT = { id: "whatsapp", label: "Pagar por WhatsApp", hint: "Te escribimos para coordinar transferencia o efectivo. Reservamos tus productos." };
const PAYPAL_PAYMENT = { id: "paypal", label: "PayPal o tarjeta", hint: "Pago seguro en línea; el pedido se confirma al instante." };

/** Payment options for the checkout. PayPal appears only when the admin has it switched on. */
export const paymentOptions = (paypalEnabled) =>
  USE_MOCK ? MOCK_PAYMENT : paypalEnabled ? [WHATSAPP_PAYMENT, PAYPAL_PAYMENT] : [WHATSAPP_PAYMENT];

export const DEFAULT_PAYMENT = USE_MOCK ? MOCK_PAYMENT[0].id : WHATSAPP_PAYMENT.id;

export const PLANES = [
  { id: "anticipo", label: `Anticipo del ${ENCARGO.anticipo * 100}%`, hint: "Pagas la mitad del encargo hoy y el resto cuando lo recibas." },
  { id: "completo", label: "Pago completo", hint: "Pagas todo hoy y al recibir no debes nada." },
];

export const validate = (v) => {
  const e = {};
  if (!v.nombre.trim()) e.nombre = "Escribe tu nombre completo.";
  const mail = emailError(v.correo);
  if (mail) e.correo = mail;
  const phone = phoneError(v.telefono, { required: true });
  if (phone) e.telefono = phone;
  if (!v.direccion.trim()) e.direccion = "Necesitamos la dirección de entrega.";
  // The zone list only appears after a department is chosen, so the department is asked first.
  if (!v.departamento) e.departamento = "Elige si el envío es en Managua u otro departamento.";
  else if (!v.zonaId) e.zonaId = "Elige la zona donde vives.";
  return e;
};

/** Datos de contacto y entrega tomados del perfil del cliente. */
export const contactFromProfile = (p) => ({
  nombre: `${p.persona.nombres} ${p.persona.apellidos}`.trim(),
  correo: p.correo,
  telefono: p.telefono ?? "",
  direccion: p.persona.direccion ?? "",
});
