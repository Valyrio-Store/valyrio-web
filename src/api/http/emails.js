import { Api, unwrap } from "./base-api";

export const getEmailTemplates = async () => unwrap(await Api.get("/email-templates"));

/** `copy`: solo los campos que cambian; `null` restaura el texto original de ese campo. */
export const updateEmailTemplate = async (key, { copy, enabled }) =>
  unwrap(await Api.put(`/email-templates/${key}`, { ...(copy ? { copy } : {}), ...(enabled === undefined ? {} : { enabled }) }));

export const resetEmailTemplate = async (key) => unwrap(await Api.delete(`/email-templates/${key}`));

/** Vista previa con datos de ejemplo; `copy` es el borrador sin guardar. */
export const previewEmailTemplate = async (key, copy) => unwrap(await Api.post(`/email-templates/${key}/preview`, { copy }));

/** Envía el correo de ejemplo al correo del admin que lo pide. */
export const sendTestEmail = async (key, copy) => unwrap(await Api.post(`/email-templates/${key}/test`, { copy }));

export const getEmailBranding = async () => unwrap(await Api.get("/email-settings"));

export const updateEmailBranding = async (patch) => unwrap(await Api.put("/email-settings", patch));

export const uploadEmailLogo = async (file) => {
  const form = new FormData();
  form.append("logo", file);
  return unwrap(await Api.post("/email-settings/logo", form, { headers: { "Content-Type": "multipart/form-data" } }));
};
