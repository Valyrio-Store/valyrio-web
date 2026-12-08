import { BRAND } from "../../../config/app";
import { formatPrice } from "../../lib/format";

/*
 * Textos del hero. Para cambiar de propuesta basta con cambiar HERO_COPY.
 * A (activa): enfocada en el detalle. B: estilo en cada pieza. C: cercana, con voseo nica.
 */
const HERO_OPTIONS = {
  A: {
    title: (
      <>
        El detalle <br />
        que te <em>define.</em>
      </>
    ),
    text: "Lentes, plata 925, relojes y perfumes escogidos uno a uno en Managua. Te lo llevamos a cualquier rincón de Nicaragua.",
  },
  B: {
    title: (
      <>
        Tu estilo, <br />
        en cada <em>detalle.</em>
      </>
    ),
    text: "Piezas que combinan con todo y regalos que se recuerdan. Envíos a todo el país y entrega en 24 h en Managua.",
  },
  C: {
    title: (
      <>
        Lo que llevás <br />
        dice <em>quién sos.</em>
      </>
    ),
    text: "Plata que no se oxida, relojes con garantía y perfumes originales. Desde Altamira hasta tu puerta.",
  },
};
export const HERO_COPY = HERO_OPTIONS.A;

/** Productos que flotan alrededor del emblema (por slug), en orden: centro, arriba, abajo. */
export const HERO_PRODUCTS = ["reloj-pablo-raez-dial-negro", "lentes-clubmaster-fotocromaticos", "anillo-infinito-plata-925"];
/** Fotos de la sección de dedicatorias (por slug). */
export const GIFT_PRODUCTS = ["anillo-infinito-plata-925", "anillo-cruzado-con-circonias"];

export const MARQUEE = [
  "Plata 925 certificada",
  "Envíos a toda Nicaragua",
  "Lentes con filtro de luz azul",
  "Empaque de regalo con dedicatoria",
  "Relojes con garantía",
  "Tarjeta, transferencia o efectivo",
];

export const STEPS = [
  { title: "Elige", text: "Explora la tienda o pregúntanos por WhatsApp. Te asesoramos con medidas y estilos." },
  { title: "Paga", text: "Tarjeta, transferencia bancaria o efectivo contra entrega en Managua." },
  { title: "Recibe", text: `Entrega en 24 h en Managua, 2–3 días a departamentos, o retira en ${BRAND.store}.` },
];

export const BENEFITS = [
  { title: "Calidad garantizada", text: "Plata certificada y relojes con 6 meses de garantía." },
  { title: "Listo para regalar", text: "Estuche y tarjeta con tu dedicatoria, sin costo." },
  { title: "Envío gratis", text: `En compras desde ${formatPrice(BRAND.freeShippingFrom)} a todo el país.` },
  { title: "Tienda física", text: `${BRAND.store}, ${BRAND.city.split(",")[0]}.` },
];
