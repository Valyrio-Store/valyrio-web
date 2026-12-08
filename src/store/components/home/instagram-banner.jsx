import { Button } from "../ui/button";
import { Icon } from "../ui/icon";
import { Reveal } from "../ui/reveal";
import { LogoMark } from "../layout/logo";
import { BRAND } from "../../../config/app";
import styles from "./instagram-banner.module.css";

/** Invitación a seguir la cuenta de Instagram. */
export function InstagramBanner() {
  return (
    <section className={styles.social} aria-labelledby="ig-title">
      <div className="container">
        <Reveal className={styles.socialInner}>
          <LogoMark size={72} />
          <div>
            <p className="eyebrow">Comunidad</p>
            <h2 id="ig-title">Únete a los +5,900 que ya nos siguen</h2>
            <p>Ingresos nuevos, sorteos y looks todas las semanas en @{BRAND.instagramHandle}.</p>
          </div>
          <Button href={BRAND.social.instagram} target="_blank" rel="noreferrer noopener" variant="gold" size="lg">
            <Icon name="instagram" size={18} /> Seguir en Instagram
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
