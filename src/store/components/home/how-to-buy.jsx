import { Link } from "react-router-dom";
import { Reveal } from "../ui/reveal";
import { SectionHead } from "../ui/section-head";
import { STEPS } from "./home-content";
import styles from "./how-to-buy.module.css";

/** Tres pasos para comprar, con enlace a las preguntas frecuentes. */
export function HowToBuy() {
  return (
    <section className="container section" aria-labelledby="howto-title" style={{ paddingTop: 0 }}>
      <SectionHead
        eyebrow="Fácil y seguro"
        title="¿Cómo comprar?"
        titleId="howto-title"
        action={
          <Link to="/about#how-to-buy" className="link-underline">
            Preguntas frecuentes
          </Link>
        }
      />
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
  );
}
