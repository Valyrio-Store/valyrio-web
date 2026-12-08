import { Reveal } from "../ui/reveal";
import { BENEFITS } from "./home-content";
import styles from "./benefits.module.css";

/** Franja de beneficios al final de la portada. */
export function Benefits() {
  return (
    <section className={`container ${styles.benefits}`} aria-label="Beneficios">
      {BENEFITS.map((b, i) => (
        <Reveal key={b.title} className={styles.benefit} delay={i * 80}>
          <h3>{b.title}</h3>
          <p className="text-muted">{b.text}</p>
        </Reveal>
      ))}
    </section>
  );
}
