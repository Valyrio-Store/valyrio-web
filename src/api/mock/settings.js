let settings = { dedicationFeeNio: 20, paypalEnabled: true, exchangeRateNio: 37 };

/** Ajustes de ejemplo para el modo demostración (se pierden al recargar). */
export const getStoreSettings = async () => ({ ...settings });

export const updateStoreSettings = async (changes) => {
  settings = { ...settings, ...changes };
  return { ...settings };
};
