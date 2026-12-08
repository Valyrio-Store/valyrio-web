import { formatPrice } from "../../lib/format";
import { ENCARGO } from "../../lib/custom-order";
import { BRAND, whatsappLink } from "../../../config/app";
import styles from "./product-detail.module.css";

/** Envío, regalo o anticipo, y enlace a WhatsApp. */
export function ProductPerks({ product, encargo }) {
  return (
    <ul role="list" className={styles.perks}>
      <li>Envíos a toda Nicaragua, gratis desde {formatPrice(BRAND.freeShippingFrom)}</li>
      {encargo ? <li>Anticipo del {ENCARGO.anticipo * 100}% y el resto al recibir</li> : <li>Empaque de regalo con dedicatoria, sin costo</li>}
      <li>
        <a className="link-underline" href={whatsappLink(`¡Hola! Me interesa: ${product.name}`)} target="_blank" rel="noreferrer noopener">
          Pregúntanos por WhatsApp
        </a>
      </li>
    </ul>
  );
}
