import { ENCARGO } from "../../lib/custom-order";
import { whatsappLink } from "../../../config/app";
import { useDedicationFee } from "../../lib/use-dedication-fee";
import { formatPrice } from "../../lib/format";
import styles from "./product-detail.module.css";

/** Envío, regalo o anticipo, y enlace a WhatsApp. */
export function ProductPerks({ product, encargo }) {
  const fee = useDedicationFee();
  return (
    <ul role="list" className={styles.perks}>
      <li>Entrega en Managua y alrededores, el costo depende de tu zona</li>
      {encargo ? <li>Anticipo del {ENCARGO.anticipo * 100}% y el resto al recibir</li> : <li>Dedicatoria escrita a mano en tarjeta {fee > 0 ? `(+${formatPrice(fee)})` : "sin costo"}, la agregas en el carrito</li>}
      <li>
        <a className="link-underline" href={whatsappLink(`¡Hola! Me interesa: ${product.name}`)} target="_blank" rel="noreferrer noopener">
          Pregúntanos por WhatsApp
        </a>
      </li>
    </ul>
  );
}
