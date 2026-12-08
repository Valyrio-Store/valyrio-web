import { useMemo } from "react";
import { useProducts } from "../hooks/use-catalog";
import { useDocumentTitle } from "../hooks/use-document-title";
import { Button } from "../components/ui/button";
import { Icon } from "../components/ui/icon";
import { Reveal } from "../components/ui/reveal";
import { BRAND, whatsappLink } from "../../config/app";
import { formatPrice } from "../lib/format";
import { SHIPPING_COST } from "../lib/cart";
import styles from "./about-page.module.css";

const STEPS = [
  { n: "01", title: "Seleccionamos", text: "Elegimos cada pieza por su diseño, materiales y durabilidad. Si no lo usaríamos, no lo vendemos." },
  { n: "02", title: "Verificamos", text: "La plata se certifica 925 y cada reloj se prueba antes de salir a la vitrina." },
  { n: "03", title: "Empacamos", text: "Estuche, bolsa de regalo y tarjeta con tu dedicatoria, sin costo adicional." },
  { n: "04", title: "Entregamos", text: "Delivery en Managua en 24 h y envíos a los 17 departamentos y regiones." },
];

const FAQ = [
  {
    id: "how-to-buy",
    title: "¿Cómo comprar?",
    items: [
      ["¿Puedo comprar desde la web?", "Sí. Agrega tus productos al carrito y finaliza la compra. También puedes escribirnos por WhatsApp y te tomamos el pedido."],
      ["¿Tienen tienda física?", `Sí, estamos en ${BRAND.store}, ${BRAND.city}. Puedes pasar a probarte lentes y anillos antes de comprar.`],
      ["¿Hacen apartados?", "Sí, apartamos cualquier pieza por 3 días con el 30% del valor."],
    ],
  },
  {
    id: "payments",
    title: "Métodos de pago",
    items: [
      ["¿Qué formas de pago aceptan?", "Tarjeta de crédito o débito, PayPal, transferencia bancaria (BAC, Banpro, Lafise) y efectivo contra entrega en Managua."],
      ["¿Puedo pagar en dólares?", "Nuestros precios están en córdobas. Si prefieres pagar en dólares, usamos el tipo de cambio oficial del día."],
    ],
  },
  {
    id: "shipping",
    title: "Envíos y cambios",
    items: [
      ["¿Cuánto tarda mi pedido?", "En Managua entregamos en 24 h. A departamentos, entre 2 y 3 días hábiles por encomienda."],
      ["¿Cuánto cuesta el envío?", `Es gratis en compras desde ${formatPrice(BRAND.freeShippingFrom)}. Para montos menores cuesta ${formatPrice(SHIPPING_COST)} a todo el país.`],
      ["¿Puedo hacer un cambio?", "Sí, tienes 7 días para cambiar tu producto siempre que esté sin uso y en su empaque original."],
    ],
  },
  {
    id: "tallas",
    title: "Guía de tallas",
    items: [
      ["¿Cómo sé la medida de mi anillo?", "Mide el diámetro interior de un anillo que te quede bien: 16.5 mm es medida 6, 17.3 mm medida 7, 18.1 mm medida 8 y 18.9 mm medida 9."],
      ["¿Los relojes se ajustan?", "Sí, quitamos eslabones gratis en tienda o te explicamos cómo hacerlo en casa."],
      ["¿Pueden poner mi graduación a los lentes?", "Sí. Tráenos tu receta y montamos micas graduadas en 48 horas."],
    ],
  },
];

export default function AboutPage() {
  useDocumentTitle("Nosotros");
  const { data: products = [] } = useProducts();
  const gallery = useMemo(() => {
    const seen = new Set();
    return products.filter((p) => p.destacado && !seen.has(p.categoria) && seen.add(p.categoria)).slice(0, 4);
  }, [products]);

  return (
    <>
      <section className={`container ${styles.intro}`}>
        <p className="eyebrow">Nosotros</p>
        <h1>
          Detalles que te <em>hacen brillar.</em>
        </h1>
        <p className={styles.lead}>
          {BRAND.name} nació en {BRAND.city.split(",")[0]} con una idea simple: que cualquiera pueda encontrar accesorios de calidad,
          con buen precio y atención personalizada. Hoy somos una comunidad de miles de clientes en toda Nicaragua.
        </p>
      </section>

      <section className={styles.band} aria-label="Nuestras colecciones">
        <div className={`container ${styles.gallery}`}>
          {gallery.map((p, i) => (
            <Reveal key={p.id} delay={i * 90}>
              <img src={p.path} alt={p.name} loading="lazy" decoding="async" width="800" height="1000" />
            </Reveal>
          ))}
        </div>
      </section>

      <section className={`container section ${styles.process}`} aria-labelledby="process-title">
        <h2 id="process-title">Nuestra promesa</h2>
        <ol role="list" className={styles.steps}>
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 90}>
              <span className={styles.n}>{s.n}</span>
              <h3>{s.title}</h3>
              <p className="text-muted">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="container" aria-labelledby="visit-title">
        <Reveal className={styles.visit}>
          <div>
            <h2 id="visit-title">Visítanos</h2>
            <p>
              {BRAND.store} · {BRAND.city}
              <br />
              Lunes a sábado, 10:00 a. m. – 7:00 p. m.
            </p>
          </div>
          <div className={styles.visitCtas}>
            <Button
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${BRAND.store}, Managua`)}`}
              target="_blank"
              rel="noreferrer noopener"
              variant="gold"
            >
              Cómo llegar
            </Button>
            <Button href={whatsappLink()} target="_blank" rel="noreferrer noopener" variant="outlineLight">
              <Icon name="whatsapp" size={18} /> {BRAND.phone}
            </Button>
          </div>
        </Reveal>
      </section>

      <section className={`container section ${styles.faq}`} aria-labelledby="faq-title">
        <h2 id="faq-title">Preguntas frecuentes</h2>
        {FAQ.map((group) => (
          <div key={group.id} id={group.id} className={styles.group}>
            <h3>{group.title}</h3>
            {group.items.map(([q, a]) => (
              <details key={q} name={`faq-${group.id}`}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        ))}
        <Button to="/shop" size="lg">Ir a la tienda</Button>
      </section>
    </>
  );
}
