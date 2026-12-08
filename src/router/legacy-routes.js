/**
 * URLs antiguas (en español o de la versión anterior) → URLs actuales.
 * Se mantienen para no romper enlaces compartidos, favoritos ni links de Instagram/WhatsApp.
 */
export const LEGACY_ROUTES = [
  // Tienda
  { from: "/tienda", to: "/shop" },
  { from: "/tienda/:category", to: ({ category }) => `/shop/${category}` },
  { from: "/producto/:id", to: ({ id }) => `/product/${id}` },
  { from: "/carrito", to: "/cart" },
  { from: "/cuenta", to: "/account" },
  { from: "/nosotros", to: "/about" },
  { from: "/registro", to: "/register" },
  { from: "/recuperar", to: "/forgot-password" },
  // Admin
  { from: "/admin/ordenes", to: "/admin/orders" },
  { from: "/admin/encargos", to: "/admin/custom-orders" },
  { from: "/admin/productos", to: "/admin/products" },
  { from: "/admin/usuarios", to: "/admin/users" },
  { from: "/admin/ajustes", to: "/admin/settings" },
  // Primera versión de la tienda
  { from: "/home", to: "/" },
  { from: "/products", to: "/shop" },
  { from: "/details/:id", to: ({ id }) => `/product/${id}` },
  { from: "/Perfil", to: "/account" },
  { from: "/acercaDe", to: "/about" },
];

/** Parámetros de búsqueda antiguos → actuales (nombre y, si aplica, valores). */
const LEGACY_QUERY = {
  orden: { key: "sort", values: { destacados: "featured", nuevo: "newest", "precio-asc": "price-asc", "precio-desc": "price-desc" } },
  talla: { key: "size" },
  disponible: { key: "available" },
  estado: { key: "status", values: { todos: "all" } },
  tipo: { key: "type", values: { todos: "all" } },
  periodo: { key: "period", values: { todo: "all", mes: "month", rango: "range" } },
  desde: { key: "from" },
  hasta: { key: "to" },
  bienvenida: { key: "welcome" },
};

const LEGACY_HASH = { "#comprar": "#how-to-buy", "#pagos": "#payments", "#envios": "#shipping" };

export function translateLegacySearch(search) {
  const next = new URLSearchParams();
  for (const [key, value] of new URLSearchParams(search)) {
    const legacy = LEGACY_QUERY[key];
    next.append(legacy?.key ?? key, legacy?.values?.[value] ?? value);
  }
  const query = next.toString();
  return query ? `?${query}` : "";
}

export const translateLegacyHash = (hash) => LEGACY_HASH[hash] ?? hash;
