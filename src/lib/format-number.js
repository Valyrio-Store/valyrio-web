// Montos en formato nicaragüense ("1,250" o "1,250.5"), compartido por la tienda y el admin.
const amount = new Intl.NumberFormat("es-NI", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** Número sin símbolo de moneda; valores vacíos o inválidos cuentan como 0. */
export const formatAmount = (value) => amount.format(Number(value) || 0);
