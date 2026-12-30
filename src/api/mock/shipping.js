/** Zonas de ejemplo para el modo demostración. */
/** Cotización de ejemplo: la misma zona, sin peso. */
export const getShippingQuote = async (zoneId) => ({ shipping: { zoneId: Number(zoneId), amountNio: 70 } });

export const getCargoRoutes = async () => [];

export const getAdminShippingZones = async () => [];

export const getShippingZones = async () => [
  { id: 1, group: "Distrito I – Zona central y sureste", name: "Altamira", priceNio: 70 },
  { id: 2, group: "Distrito I – Zona central y sureste", name: "Bolonia", priceNio: 90 },
  { id: 3, group: "Distrito IV – Zona centro-oriental", name: "Ciudad Jardín", priceNio: 90 },
];
