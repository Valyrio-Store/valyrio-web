/** Sección numerada del formulario de producto. */
export default function FormSection({ n, title, hint, children, aside }) {
  return (
    <section className="pd-section">
      <header className="pd-section__head">
        <span className="pd-section__n" aria-hidden="true">
          {n}
        </span>
        <div>
          <h3>{title}</h3>
          {hint && <p>{hint}</p>}
        </div>
        {aside}
      </header>
      <div className="pd-section__body">{children}</div>
    </section>
  );
}
