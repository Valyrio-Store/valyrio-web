import { db, delay, clone } from "./db";

export const getInvoiceById = async (facturaId) => {
  await delay(150);
  return clone(db.invoices.find((f) => String(f.factura_pk) === String(facturaId)) || null);
};

export const createInvoice = async (products, cliente) => {
  await delay();
  return { message: "Factura creada (mock)", productos: products, cliente };
};

export const getInvoices = async () => {
  await delay();
  return clone(db.invoices);
};

export const getSales = async () => {
  await delay();
  return clone(db.invoices);
};
