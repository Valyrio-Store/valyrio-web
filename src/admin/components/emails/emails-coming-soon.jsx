import MarkEmailUnreadOutlinedIcon from "@mui/icons-material/MarkEmailUnreadOutlined";
import "../../styles/emails.css";
import { PageHeader, Panel } from "../ui";

const FUTURE = [
  "Cambiar el texto de cada correo: bienvenida, pedido recibido, en camino, entregado…",
  "Cambiar el logo, el lema y la nota al pie de todos los correos.",
  "Ver cómo queda el correo en vivo, editándolo con un clic sobre el texto.",
  "Enviarte un correo de prueba y activar o desactivar cada aviso.",
];

/** Aviso de función futura: la edición de correos está construida pero apagada hasta contar con un plan que permita enviarlos. */
export default function EmailsComingSoon() {
  return (
    <>
      <PageHeader title="Correos" subtitle="Personaliza lo que reciben tus clientes." />
      <Panel title="Próximamente">
        <div className="em-soon">
          <MarkEmailUnreadOutlinedIcon className="em-soon__icon" aria-hidden="true" />
          <div>
            <p className="em-soon__lead">
              <span className="em-soon__tag">Requiere un plan superior</span>
            </p>
            <p>
              Esta función ya está construida, pero por ahora está desactivada: para enviar correos a los clientes la tienda necesita un
              plan de alojamiento que lo permita. Cuando se active, desde aquí podrás:
            </p>
            <ul>
              {FUTURE.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="em-hint">El resto del panel funciona con normalidad.</p>
          </div>
        </div>
      </Panel>
    </>
  );
}
