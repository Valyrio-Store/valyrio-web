import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useProducts } from "../hooks/use-catalog";
import { useDocumentTitle } from "../hooks/use-document-title";
import { Button } from "../components/ui/button";
import { Icon } from "../components/ui/icon";
import { Price } from "../components/ui/price";
import { Reveal } from "../components/ui/reveal";
import { LogoMark } from "../components/layout/logo";
import { ProductGrid } from "../components/product/product-grid";
import { ProductCard } from "../components/product/product-card";
import { CATEGORY_META, formatPrice } from "../lib/format";
import { ENCARGO } from "../lib/custom-order";
import { BRAND, whatsappLink } from "../../config/app";
import styles from "./home-page.module.css";

/*
 * Textos del hero. Para cambiar de propuesta basta con cambiar HERO_COPY.
 * A (activa): enfocada en el detalle. B: estilo en cada pieza. C: cercana, con voseo nica.
 */
const HERO_OPTIONS = {
  A: {
    title: (
      <>
        El detalle <br />
        que te <em>define.</em>
      </>
    ),
    text: "Lentes, plata 925, relojes y perfumes escogidos uno a uno en Managua. Te lo llevamos a cualquier rincón de Nicaragua.",
  },
  B: {
    title: (
      <>
        Tu estilo, <br />
        en cada <em>detalle.</em>
      </>
    ),
    text: "Piezas que combinan con todo y regalos que se recuerdan. Envíos a todo el país y entrega en 24 h en Managua.",
  },
  C: {
    title: (
      <>
        Lo que llevás <br />
        dice <em>quién sos.</em>
      </>
    ),
    text: "Plata que no se oxida, relojes con garantía y perfumes originales. Desde Altamira hasta tu puerta.",
  },
};
const HERO_COPY = HERO_OPTIONS.A;

const MARQUEE = [
  "Plata 925 certificada",
  "Envíos a toda Nicaragua",
  "Lentes con filtro de luz azul",
  "Empaque de regalo con dedicatoria",
  "Relojes con garantía",
  "Tarjeta, transferencia o efectivo",
];


const STEPS = [
  { title: "Elige", text: "Explora la tienda o pregúntanos por WhatsApp. Te asesoramos con medidas y estilos." },
  { title: "Paga", text: "Tarjeta, transferencia bancaria o efectivo contra entrega en Managua." },
  { title: "Recibe", text: `Entrega en 24 h en Managua, 2–3 días a departamentos, o retira en ${BRAND.store}.` },
];

const BENEFITS = [
  { title: "Calidad garantizada", text: "Plata certificada y relojes con 6 meses de garantía." },
  { title: "Listo para regalar", text: "Estuche y tarjeta con tu dedicatoria, sin costo." },
  { title: "Envío gratis", text: `En compras desde ${formatPrice(BRAND.freeShippingFrom)} a todo el país.` },
  { title: "Tienda física", text: `${BRAND.store}, ${BRAND.city.split(",")[0]}.` },
];

export default function HomePage() {
  useDocumentTitle(null, `${BRAND.name}: lentes, joyería de plata 925, relojes y perfumes en Managua, Nicaragua.`);
  const { data: products = [], loading } = useProducts();

  const byId = useMemo(() => Object.fromEntries(products.map((p) => [p.slug, p])), [products]);
  const featured = useMemo(() => products.filter((p) => p.destacado).slice(0, 8), [products]);
  const newest = useMemo(
    () =>
      [...products]
        .filter((p) => p.estado !== "Agotado")
        .sort((a, b) => new Date(b.fecha_de_publicacion) - new Date(a.fecha_de_publicacion))
        .slice(0, 8),
    [products]
  );
  const cats = useMemo(
    () =>
      Object.entries(CATEGORY_META).map(([id, meta]) => {
        const items = products.filter((p) => p.categoria === id);
        return { id, ...meta, count: items.length, cover: (items.find((p) => p.destacado) ?? items[0])?.path };
      }),
    [products]
  );

  const jerseys = useMemo(
    () => products.filter((p) => p.porEncargo).sort((a, b) => Number(b.destacado) - Number(a.destacado)).slice(0, 4),
    [products]
  );

  const heroMain = byId["reloj-pablo-raez-dial-negro"];
  const heroA = byId["lentes-clubmaster-fotocromaticos"];
  const heroB = byId["anillo-infinito-plata-925"];
  const giftA = byId["anillo-infinito-plata-925"];
  const giftB = byId["anillo-cruzado-con-circonias"];

  return (
    <>
      {/* HERO */}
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
              <Button to="/tienda" variant="gold" size="lg">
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
            {[heroMain, heroA, heroB].map(
              (p, i) =>
                p && (
                  <Link key={p.id} to={`/producto/${p.id}`} tabIndex={-1} className={`${styles.float} ${[styles.floatC, styles.floatA, styles.floatB][i]}`}>
                    <img src={p.path} alt="" width="80" height="100" decoding="async" />
                    <span>
                      <small>{CATEGORY_META[p.categoria]?.label}</small>
                      <strong>{p.name}</strong>
                      <Price value={p.price} />
                    </span>
                  </Link>
                )
            )}
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className={styles.marquee} aria-label={MARQUEE.join(", ")}>
        <div className={styles.track} aria-hidden="true">
          {[0, 1].map((k) => (
            <span key={k}>
              {MARQUEE.map((m) => (
                <span key={m}>
                  {m} <span className={styles.star}>✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* CATEGORÍAS */}
      <section className="section container" aria-labelledby="cats-title">
        <Reveal className="section-head">
          <div>
            <p className="eyebrow">Colecciones</p>
            <h2 id="cats-title">Encuentra tu estilo</h2>
          </div>
        </Reveal>
        {/* Índice editorial: tipografía grande numerada; la foto aparece al pasar el cursor */}
        <ol className={styles.index} aria-busy={loading || undefined}>
          {cats.map((c, i) => (
            <Reveal as="li" key={c.id} delay={i * 70}>
              <Link to={`/tienda/${c.id}`} className={styles.row}>
                <span className={styles.num} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.rowTitle}>{c.label}</span>
                <span className={styles.rowText}>{c.blurb}</span>
                <span className={styles.rowCount}>
                  {loading ? "…" : c.encargo ? "Por encargo" : `${c.count} ${c.count === 1 ? "pieza" : "piezas"}`}
                </span>
                {c.cover && <img className={styles.rowImg} src={c.cover} alt="" loading="lazy" decoding="async" width="800" height="1000" />}
              </Link>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* DESTACADOS */}
      <section className="section container" aria-labelledby="featured-title" style={{ paddingTop: 0 }}>
        <Reveal className="section-head">
          <div>
            <p className="eyebrow">Selección de la casa</p>
            <h2 id="featured-title">Los favoritos</h2>
          </div>
          <Link to="/tienda" className="link-underline">Ver toda la tienda</Link>
        </Reveal>
        <ProductGrid products={featured} loading={loading} skeletonCount={4} />
      </section>

      {/* CAMISETAS POR ENCARGO (Valyrio Store) */}
      <section className="section container" aria-labelledby="jerseys-title" style={{ paddingTop: 0 }}>
        <Reveal className="section-head">
          <div>
            <p className="eyebrow">Por encargo</p>
            <h2 id="jerseys-title">Camisetas de fútbol</h2>
            <p className="text-muted">Con tu nombre y número. Llegan en {ENCARGO.diasMin}–{ENCARGO.diasMax} días.</p>
          </div>
          <Link to="/tienda/camisetas" className="link-underline">Ver camisetas</Link>
        </Reveal>
        <ProductGrid products={jerseys} loading={loading} skeletonCount={4} />
      </section>

      {/* DEDICATORIAS */}
      <section className={styles.gift} aria-labelledby="gift-title">
        <div className={`container ${styles.giftGrid}`}>
          <Reveal className={styles.giftMedia}>
            {giftA && <img src={giftA.path} alt="" loading="lazy" decoding="async" width="800" height="1000" />}
            {giftB && <img src={giftB.hoverPath || giftB.path} alt="" loading="lazy" decoding="async" width="800" height="1000" />}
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
            <div className={styles.heroCtas}>
              <Button to="/tienda/joyeria" variant="gold">Ver joyería</Button>
              <Button href={whatsappLink("¡Hola! Quiero enviar un regalo con dedicatoria.")} target="_blank" rel="noreferrer noopener" variant="outlineLight">
                Pedir con dedicatoria
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* NOVEDADES (carrusel con scroll-snap nativo) */}
      <section className="section" aria-labelledby="new-title">
        <div className="container">
          <Reveal className="section-head">
            <div>
              <p className="eyebrow">Recién llegados</p>
              <h2 id="new-title">Nuevos ingresos</h2>
            </div>
            <Link to="/tienda?orden=nuevo" className="link-underline">Ver novedades</Link>
          </Reveal>
        </div>
        <ul role="list" className={styles.rail} tabIndex={0} aria-label="Carrusel de novedades, desplázate horizontalmente">
          {newest.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </section>

      {/* CÓMO COMPRAR */}
      <section className={`container section ${styles.howto}`} aria-labelledby="howto-title" style={{ paddingTop: 0 }}>
        <Reveal className="section-head">
          <div>
            <p className="eyebrow">Fácil y seguro</p>
            <h2 id="howto-title">¿Cómo comprar?</h2>
          </div>
          <Link to="/nosotros#comprar" className="link-underline">Preguntas frecuentes</Link>
        </Reveal>
        <ol role="list" className={styles.steps}>
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 100} className={styles.step}>
              <span className={styles.stepN}>0{i + 1}</span>
              <h3>{s.title}</h3>
              <p className="text-muted">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* INSTAGRAM */}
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

      {/* BENEFICIOS */}
      <section className={`container ${styles.benefits}`} aria-label="Beneficios">
        {BENEFITS.map((b, i) => (
          <Reveal key={b.title} className={styles.benefit} delay={i * 80}>
            <h3>{b.title}</h3>
            <p className="text-muted">{b.text}</p>
          </Reveal>
        ))}
      </section>
    </>
  );
}
