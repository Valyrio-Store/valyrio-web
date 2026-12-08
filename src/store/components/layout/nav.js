import { CATEGORY_META } from "../../lib/format";

// Navegación principal corta: las colecciones viven dentro del menú "Colecciones".
export const NAV_LINKS = [
  { to: "/", label: "Inicio", end: true, icon: "home" },
  { to: "/shop", label: "Tienda", end: true, icon: "bag" },
  { to: "/shop/camisetas", label: "Camisetas", icon: "shirt" },
  { to: "/about", label: "Nosotros", icon: "crown" },
];

// Las camisetas (por encargo) tienen su propia entrada en el menú, no van dentro de "Colecciones".
export const COLLECTION_LINKS = Object.entries(CATEGORY_META)
  .filter(([, meta]) => !meta.encargo)
  .map(([id, meta]) => ({ to: `/shop/${id}`, label: meta.label, blurb: meta.blurb, icon: meta.icon }));
