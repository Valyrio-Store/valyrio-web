import { Icon } from "../ui/icon";
import { CATEGORY_META } from "../../lib/format";
import { ENCARGO } from "../../lib/custom-order";
import { BRAND } from "../../../config/app";
import styles from "./product-detail.module.css";

function Section({ title, open, id, children }) {
  return (
    <details open={open} id={id}>
      <summary>{title} <Icon name="chevronDown" size={18} /></summary>
      {children}
    </details>
  );
}

/** Detalles, guía de medidas y envíos/cambios (con textos distintos para los encargos). */
export function ProductAccordion({ product, encargo }) {
  const meta = CATEGORY_META[product.categoria];
  return (
    <div className={styles.accordion}>
      <Section title="Detalles" open>
        <p>{meta?.details}</p>
      </Section>
      <Section title="Guía de medidas">
        <p>{meta?.guide}</p>
      </Section>
      <Section title="Envíos y cambios" id="shipping">
        {encargo ? (
          <p>
            Los encargos llegan en {ENCARGO.diasMin} a {ENCARGO.diasMax} días; te avisamos por WhatsApp para coordinar la entrega
            o el retiro en {BRAND.store}. Al ser personalizadas, las camisetas con nombre y número no tienen cambio: revisa la guía
            de tallas antes de pedir.
          </p>
        ) : (
          <p>
            Managua: entrega en 24 h o retiro en {BRAND.store}. Departamentos: 2–3 días hábiles. Cambios dentro de 7 días si el
            producto está sin uso y en su empaque original.
          </p>
        )}
      </Section>
    </div>
  );
}
