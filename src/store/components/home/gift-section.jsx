import { Button } from "../ui/button";
import { Reveal } from "../ui/reveal";
import { whatsappLink } from "../../../config/app";
import styles from "./gift-section.module.css";
// Los botones usan el mismo contenedor (y entrada animada) que los del hero.
import heroStyles from "./hero-section.module.css";

/** Dedicatorias: fotos con una nota escrita a mano y los llamados a pedir un regalo. */
export function GiftSection({ photoA, photoB }) {
  return (
    <section className={styles.gift} aria-labelledby="gift-title">
      <div className={`container ${styles.giftGrid}`}>
        <Reveal className={styles.giftMedia}>
          {photoA && <img src={photoA.path} alt="" loading="lazy" decoding="async" width="800" height="1000" />}
          {photoB && <img src={photoB.hoverPath || photoB.path} alt="" loading="lazy" decoding="async" width="800" height="1000" />}
          <p className={styles.note}>
            <span>Para Ana,</span>
            <span>gracias por cada día. ¡Feliz aniversario!</span>
          </p>
        </Reveal>
        <Reveal className={styles.giftText} delay={120}>
          <p className="eyebrow">Dedicatorias</p>
          <h2 id="gift-title">
            El regalo perfecto, <em>con tus palabras.</em>
          </h2>
          <p>
            Cada pieza viaja en su estuche con una tarjeta escrita a mano con tu mensaje. Tú eliges el detalle, nosotros nos
            encargamos de que llegue perfecto.
          </p>
          <ul role="list" className={styles.giftList}>
            <li>Estuche y tarjeta sin costo</li>
            <li>Entrega sorpresa en Managua</li>
            <li>Te enviamos foto antes de entregar</li>
          </ul>
          <div className={heroStyles.heroCtas}>
            <Button to="/shop/joyeria" variant="gold">Ver joyería</Button>
            <Button href={whatsappLink("¡Hola! Quiero enviar un regalo con dedicatoria.")} target="_blank" rel="noreferrer noopener" variant="outlineLight">
              Pedir con dedicatoria
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
