import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "../ui/icon";
import { Skeleton } from "../ui/skeleton";
import styles from "./product-gallery.module.css";

const AUTOPLAY_MS = 4000;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Galería de producto: carrusel nativo con scroll-snap.
 * - Con 2+ imágenes rota sola cada 4 s; se pausa con hover, foco, pestaña oculta o fuera de pantalla.
 * - Respeta prefers-reduced-motion (no arranca sola) y tiene botón de pausa/reproducir.
 * - Flechas, miniaturas (con aria-current) y swipe/scroll en móvil.
 */
export function ProductGallery({ images = [], name, loading }) {
  const trackRef = useRef(null);
  const rootRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hold, setHold] = useState({ hover: false, focus: false, hidden: false, offscreen: false });
  const count = images.length;
  const multi = count > 1;

  // Autoplay sólo si hay varias imágenes y el usuario no pidió menos movimiento.
  useEffect(() => {
    setIndex(0);
    setPlaying(multi && !reducedMotion());
    trackRef.current?.scrollTo({ left: 0 });
  }, [images, multi]);

  const goTo = useCallback(
    (i) => {
      const track = trackRef.current;
      if (!track || !count) return;
      const next = (i + count) % count;
      track.scrollTo({ left: next * track.clientWidth, behavior: reducedMotion() ? "auto" : "smooth" });
      setIndex(next);
    },
    [count]
  );

  // Sincroniza el índice cuando el usuario desliza (scrollend con respaldo por scroll).
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !multi) return;
    const sync = () => setIndex(Math.round(track.scrollLeft / Math.max(track.clientWidth, 1)));
    let t;
    const onScroll = () => {
      clearTimeout(t);
      t = setTimeout(sync, 120);
    };
    const hasScrollEnd = "onscrollend" in window;
    track.addEventListener(hasScrollEnd ? "scrollend" : "scroll", hasScrollEnd ? sync : onScroll, { passive: true });
    return () => {
      clearTimeout(t);
      track.removeEventListener(hasScrollEnd ? "scrollend" : "scroll", hasScrollEnd ? sync : onScroll);
    };
  }, [multi, count]);

  // Pausa automática: pestaña oculta y galería fuera de pantalla.
  useEffect(() => {
    if (!multi) return;
    const onVis = () => setHold((h) => ({ ...h, hidden: document.hidden }));
    document.addEventListener("visibilitychange", onVis);
    const io = new IntersectionObserver(([entry]) => setHold((h) => ({ ...h, offscreen: !entry.isIntersecting })), {
      threshold: 0.35,
    });
    if (rootRef.current) io.observe(rootRef.current);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io.disconnect();
    };
  }, [multi]);

  const paused = !playing || hold.hover || hold.focus || hold.hidden || hold.offscreen;

  useEffect(() => {
    if (!multi || paused) return;
    const id = setTimeout(() => goTo(index + 1), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [multi, paused, index, goTo]);

  if (loading) {
    return (
      <div className={styles.gallery} aria-busy="true" aria-label="Cargando imágenes">
        <Skeleton height="auto" radius="var(--radius-lg)" className={styles.skMain} />
        <div className={styles.thumbs}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} width={64} height={80} radius="var(--radius-sm)" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section
      ref={rootRef}
      className={styles.gallery}
      aria-roledescription="carrusel"
      aria-label={`Imágenes de ${name}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHold((h) => ({ ...h, hover: true }))}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHold((h) => ({ ...h, hover: false }))}
      onFocus={() => setHold((h) => ({ ...h, focus: true }))}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHold((h) => ({ ...h, focus: false }))}
    >
      <div className={styles.stage}>
        {multi && (
          <div className={styles.controls}>
            <button type="button" className={styles.ctrl} onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pausar rotación automática" : "Reproducir rotación automática"}>
              <Icon name={playing ? "pause" : "play"} size={16} />
            </button>
            <button type="button" className={`${styles.ctrl} ${styles.prev}`} onClick={() => goTo(index - 1)} aria-label="Imagen anterior">
              <Icon name="arrowLeft" size={18} />
            </button>
            <button type="button" className={`${styles.ctrl} ${styles.next}`} onClick={() => goTo(index + 1)} aria-label="Imagen siguiente">
              <Icon name="arrowRight" size={18} />
            </button>
          </div>
        )}

        <div ref={trackRef} className={styles.track}>
          {images.map((src, i) => (
            <div
              key={src}
              className={styles.slide}
              role={multi ? "group" : undefined}
              aria-roledescription={multi ? "imagen" : undefined}
              aria-label={multi ? `${i + 1} de ${count}` : undefined}
              inert={multi && i !== index ? "" : undefined}
            >
              <img
                src={src}
                alt={i === 0 ? name : `${name}, vista ${i + 1}`}
                width="800"
                height="1000"
                decoding="async"
                fetchpriority={i === 0 ? "high" : undefined}
                loading={i === 0 ? undefined : "lazy"}
              />
            </div>
          ))}
        </div>

        {multi && (
          <>
            <span className={styles.counter} aria-live={paused ? "polite" : "off"} aria-atomic="true">
              <span className="visually-hidden">Imagen </span>
              {index + 1} <span aria-hidden="true">/</span>
              <span className="visually-hidden"> de </span> {count}
            </span>
            {!paused && <span key={index} className={styles.progress} aria-hidden="true" style={{ "--dur": `${AUTOPLAY_MS}ms` }} />}
          </>
        )}
      </div>

      {multi && (
        <div className={styles.thumbs} role="group" aria-label="Elegir imagen">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => goTo(i)}
              aria-current={i === index ? "true" : undefined}
              aria-label={`Ver imagen ${i + 1} de ${count}`}
            >
              <img src={src} alt="" width="64" height="80" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
