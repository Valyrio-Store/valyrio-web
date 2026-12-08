import FormError from "./form-error";

/** Etiqueta + control + contador de caracteres + ayuda o error. */
export default function FormField({ label, error, hint, count, max, optional, children, id }) {
  return (
    <div className="pd-field" data-invalid={error ? "" : undefined}>
      <div className="pd-field__top">
        <label htmlFor={id}>
          {label}
          {optional && <span className="faint"> (opcional)</span>}
        </label>
        {max != null && (
          <span className={`pd-count${count > max ? " pd-count--over" : ""}`} aria-hidden="true">
            {count}/{max}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <FormError id={`${id}-msg`}>{error}</FormError>
      ) : (
        hint && (
          <p className="pd-hint" id={`${id}-msg`}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}
