// Gestión de zonas de envío: solo existe con la API real.
import { Api, unwrap } from "./http/base-api";

export const getAdminZones = async () => unwrap(await Api.get("/admin/shipping-zones"));
export const createZone = async (zone) => unwrap(await Api.post("/admin/shipping-zones", zone));
export const updateZone = async (id, changes) => unwrap(await Api.patch(`/admin/shipping-zones/${id}`, changes));
export const deleteZone = async (id) => Api.delete(`/admin/shipping-zones/${id}`);
