import { Api, unwrap } from "./base-api";

/** Valores de la tienda que el admin puede cambiar (hoy: tarifa de la dedicatoria). */
export const getStoreSettings = async () => unwrap(await Api.get("/store-settings"));

export const updateStoreSettings = async (changes) => unwrap(await Api.patch("/admin/store-settings", changes));
