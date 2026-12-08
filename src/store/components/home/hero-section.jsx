import { Link } from "react-router-dom";
import { Button } from "../ui/button";
import { Icon } from "../ui/icon";
import { Price } from "../ui/price";
import { LogoMark } from "../layout/logo";
import { CATEGORY_META } from "../../lib/format";
import { BRAND, whatsappLink } from "../../../config/app";
import { HERO_COPY } from "./home-content";
import styles from "./hero-section.module.css";

const FLOAT_POSITION = [styles.floatC, styles.floatA, styles.floatB];

/** Tarjeta de producto que flota junto al emblema. */
function FloatingProduct({ product, index }) {
  return (
    <Link to={`/product/${product.id}`} tabIndex={-1} className={`${styles.float} ${FLOAT_POSITION[index]}`}>
      <img src={product.path} alt="" width="80" height="100" decoding="async" />
      <span>
        <small>{CATEGORY_META[product.categoria]?.label}</small>
        <strong>{product.name}</strong>
        <Price value={product.price} />
      </span>
    </Link>
  );
}

/** Emblema grande con un anillo de texto que gira lento. */
function Emblem() {
  return (
    <div className={styles.emblem}>
      <svg className={styles.ring} viewBox="0 0 200 200">
        <defs>
          <path id="hero-ring" d="M100,100 m-88,0 a88,88 0 1,1 176,0 a88,88 0 1,1 -176,0" />
        </defs>
        <text>
          <textPath href="#hero-ring" textLength="550" lengthAdjust="spacing">
            VALYRIO PLUS · ACCESORIOS · MANAGUA · NICARAGUA · VALYRIO PLUS · ACCESORIOS · MANAGUA · NICARAGUA ·
          </textPath>
        </text>
      </svg>
      <LogoMark size={320} className={styles.bigMark} />
    </div>
  );
}

/** Portada: propuesta, llamados a la acción, cifras y el emblema con productos flotando. */
export function HeroSection({ products }) {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={`container ${styles.heroGrid}`}>
        <div className={styles.heroContent}>
          <p className={`eyebrow ${styles.heroEyebrow}`}>
            <span className={styles.dot} aria-hidden="true" /> Nueva colección · {BRAND.city.split(",")[0]}
          </p>
          <h1 id="hero-title" className={styles.heroTitle}>
            {HERO_COPY.title}
          </h1>
          <p className={styles.heroText}>{HERO_COPY.text}</p>
          <div className={styles.heroCtas}>
            <Button to="/shop" variant="gold" size="lg">
              Explorar la tienda <Icon name="arrowRight" size={18} />
            </Button>
            <Button href={whatsappLink()} target="_blank" rel="noreferrer noopener" variant="outlineLight" size="lg">
              <Icon name="whatsapp" size={18} /> Escríbenos
            </Button>
          </div>
          <dl className={styles.heroStats}>
            <div><dt>Seguidores</dt><dd>+5.9K</dd></div>
            <div><dt>Plata</dt><dd>925</dd></div>
            <div><dt>Envíos</dt><dd>17 dptos.</dd></div>
          </dl>
        </div>

        {/* El emblema es el protagonista: grande, con un anillo de texto que gira lento */}
        <div className={styles.stage} aria-hidden="true">
          <Emblem />
          {products.map((p, i) => p && <FloatingProduct key={p.id} product={p} index={i} />)}
        </div>
      </div>
    </section>
  );
}
