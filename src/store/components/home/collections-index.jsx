import { Link } from "react-router-dom";
import { Reveal } from "../ui/reveal";
import { SectionHead } from "../ui/section-head";
import styles from "./collections-index.module.css";

const countLabel = (c, loading) => (loading ? "…" : c.encargo ? "Por encargo" : `${c.count} ${c.count === 1 ? "pieza" : "piezas"}`);

/** Índice editorial de colecciones: tipografía grande numerada; la foto aparece al pasar el cursor. */
export function CollectionsIndex({ categories, loading }) {
  return (
    <section className="section container" aria-labelledby="cats-title">
      <SectionHead eyebrow="Colecciones" title="Encuentra tu estilo" titleId="cats-title" />
      <ol className={styles.index} aria-busy={loading || undefined}>
        {categories.map((c, i) => (
          <Reveal as="li" key={c.id} delay={i * 70}>
            <Link to={`/shop/${c.id}`} className={styles.row}>
              <span className={styles.num} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <span className={styles.rowTitle}>{c.label}</span>
              <span className={styles.rowText}>{c.blurb}</span>
              <span className={styles.rowCount}>{countLabel(c, loading)}</span>
              {c.cover && <img className={styles.rowThumb} src={c.cover} alt="" loading="lazy" decoding="async" width="64" height="80" />}
              {c.cover && <img className={styles.rowImg} src={c.cover} alt="" loading="lazy" decoding="async" width="800" height="1000" />}
            </Link>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
