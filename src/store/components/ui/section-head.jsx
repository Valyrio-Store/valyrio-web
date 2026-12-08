import { Reveal } from "./reveal";

/** Encabezado de sección: eyebrow, título (h2) y, opcionalmente, un texto y una acción a la derecha. */
export function SectionHead({ eyebrow, title, titleId, children, action }) {
  return (
    <Reveal className="section-head">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
      {action}
    </Reveal>
  );
}
