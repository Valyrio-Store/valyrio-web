import { useLocation } from "react-router-dom";
import { whatsappLink } from "../../../config/app";
import { Icon } from "../ui/icon";
import styles from "./whatsapp-button.module.css";

/** Botón flotante para escribir por WhatsApp (canal principal de venta de la tienda). */
export function WhatsAppButton() {
  const { pathname } = useLocation();
  // En carrito y checkout no tapamos la barra de pago
  if (pathname === "/carrito" || pathname === "/checkout") return null;
  return (
    <a className={styles.fab} href={whatsappLink()} target="_blank" rel="noreferrer noopener" aria-label="Escríbenos por WhatsApp">
      <Icon name="whatsapp" size={26} />
      <span className={styles.label}>¿Te ayudamos?</span>
    </a>
  );
}
