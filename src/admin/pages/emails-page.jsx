import { useCallback, useEffect, useState } from "react";
import "../styles/emails.css";
import { getEmailBranding, getEmailTemplates } from "../../api/emails";
import { PageHeader } from "../components/ui";
import EmailList from "../components/emails/email-list";
import EmailEditor from "../components/emails/email-editor";
import BrandingEditor from "../components/emails/branding-editor";
import EmailsComingSoon from "../components/emails/emails-coming-soon";
import { EMAILS_ENABLED } from "../../config/app";

/** Correos a clientes: el admin cambia textos, logo y datos de la tienda sin tocar código. */
function EmailsManager() {
  const [templates, setTemplates] = useState(null);
  const [branding, setBranding] = useState(null);
  const [selected, setSelected] = useState("welcome");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    Promise.all([getEmailTemplates(), getEmailBranding()])
      .then(([t, b]) => {
        setTemplates(t);
        setBranding(b);
      })
      .catch((e) => setError(e.message || "No se pudieron cargar los correos"));
  }, []);
  useEffect(load, [load]);

  const replace = (updated) => setTemplates((list) => list.map((t) => (t.key === updated.key ? updated : t)));
  const current = templates?.find((t) => t.key === selected);

  return (
    <>
      <PageHeader title="Correos" subtitle="Cambia lo que dicen los correos que reciben tus clientes, su logo y los datos de la tienda." />
      {error && <p className="adm-empty" role="alert">{error}</p>}
      {!templates || !branding ? (
        !error && <span className="adm-skel" style={{ blockSize: 320, display: "block" }} />
      ) : (
        <div className="em-layout">
          <EmailList templates={templates} selected={selected} onSelect={setSelected} />
          {selected === "__brand" ? (
            <BrandingEditor branding={branding} onChanged={setBranding} />
          ) : (
            current && <EmailEditor key={current.key} template={current} branding={branding} onChanged={replace} onBrandingChanged={setBranding} />
          )}
        </div>
      )}
    </>
  );
}

/** Mientras el envío de correo no esté disponible se muestra el aviso; el gestor completo queda intacto debajo. */
export default function EmailsPage() {
  return EMAILS_ENABLED ? <EmailsManager /> : <EmailsComingSoon />;
}
