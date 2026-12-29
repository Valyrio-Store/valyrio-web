import { useCallback, useEffect, useState } from "react";
import "../styles/emails.css";
import { getEmailBranding, getEmailTemplates } from "../../api/emails";
import { PageHeader } from "../components/ui";
import EmailList from "../components/emails/email-list";
import EmailEditor from "../components/emails/email-editor";
import BrandingEditor from "../components/emails/branding-editor";

/** Correos a clientes: el admin cambia textos, logo y datos de la tienda sin tocar código. */
function EmailsManager() {
  const [templates, setTemplates] = useState(null);
  const [branding, setBranding] = useState(null);
  const [selected, setSelected] = useState("welcome");
  const [error, setError] = useState("");
  const [device, setDevice] = useState("desktop"); // vista previa de escritorio o móvil; se conserva al cambiar de correo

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
      <PageHeader title="Correos" subtitle="Lo que dicen los correos que reciben tus clientes, su logo y los datos de la tienda." />
      {error && <p className="adm-empty" role="alert">{error}</p>}
      {!templates || !branding ? (
        !error && (
          <div className="em-layout" aria-busy="true" aria-label="Cargando correos">
            <span className="adm-skel em-sk-list" />
            <span className="adm-skel em-sk-stage" />
            <span className="adm-skel em-sk-side" />
          </div>
        )
      ) : (
        <div className="em-layout">
          <EmailList templates={templates} selected={selected} onSelect={setSelected} />
          {selected === "__brand" ? (
            <BrandingEditor branding={branding} onChanged={setBranding} />
          ) : (
            current && <EmailEditor key={current.key} template={current} branding={branding} device={device} onDevice={setDevice} onChanged={replace} onBrandingChanged={setBranding} />
          )}
        </div>
      )}
    </>
  );
}

/** Mientras el envío de correo no esté disponible se muestra el aviso; el gestor completo queda intacto debajo. */
export default function EmailsPage() {
  return <EmailsManager />;
}
