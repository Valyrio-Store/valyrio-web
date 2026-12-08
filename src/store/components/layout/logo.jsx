import { useId } from "react";
import { Link } from "react-router-dom";
import { BRAND } from "../../../config/app";

/**
 * Emblema de Valyrio Plus: escudo con la V, corona y cinta (inspirado en el logo de la marca).
 * SVG inline para que sea nítido a cualquier tamaño y no cueste una petición.
 */
export function LogoMark({ size = 40, className = "", title, ...rest }) {
  const id = useId().replace(/:/g, "");
  const gold = `g${id}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      {...rest}
    >
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          {/* Colores por tema: dorado en Valyrio Plus, plata en Valyrio Store (ver tokens.css) */}
          <stop offset="0" style={{ stopColor: "var(--logo-1, #f7e3a1)" }} />
          <stop offset="0.45" style={{ stopColor: "var(--logo-2, #d4ad57)" }} />
          <stop offset="1" style={{ stopColor: "var(--logo-3, #9b7426)" }} />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="31" fill="#0b0a09" />
      <circle cx="32" cy="32" r="29" fill="none" stroke={`url(#${gold})`} strokeWidth="1.5" />
      {/* corona */}
      <path d="M21 17l3.5 3 3-5 4.5 5 4.5-5 3 5 3.5-3-2 7H23l-2-7Z" fill={`url(#${gold})`} />
      {/* escudo */}
      <path d="M19 25h26v9c0 8-6 13-13 16-7-3-13-8-13-16v-9Z" fill="none" stroke={`url(#${gold})`} strokeWidth="2" />
      {/* V */}
      <path d="M23.5 28h6l2.5 9 2.5-9h6L33.5 45h-3L23.5 28Z" fill={`url(#${gold})`} />
      {/* cinta */}
      <path d="M15 42h34l-3 4 3 4H15l3-4-3-4Z" fill="#0b0a09" stroke={`url(#${gold})`} strokeWidth="1.2" />
      {/* textLength ajusta la palabra al hueco de la cinta: sin letterSpacing, que corría la V hacia el borde */}
      <text
        x="32"
        y="48"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize="5"
        fontWeight="700"
        textLength="25"
        lengthAdjust="spacingAndGlyphs"
        fill={`url(#${gold})`}
      >
        VALYRIO
      </text>
    </svg>
  );
}

/**
 * Logo completo (emblema + nombre) enlazado al inicio. La segunda palabra cambia con el tema:
 * PLUS en la tienda y STORE en la sección de camisetas. `animated` marca el logo del header
 * para la transición de tema (solo puede haber uno con ese nombre en la página).
 */
export function Logo({ className = "", compact = false, animated = false }) {
  return (
    <Link
      to="/"
      className={className}
      aria-label={`${BRAND.name}, ir al inicio`}
      style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem" }}
    >
      <LogoMark
        size={compact ? 34 : 40}
        data-brand-mark={animated ? "" : undefined}
        style={animated ? { viewTransitionName: "brand-mark" } : undefined}
      />
      <span style={{ display: "grid", lineHeight: 1 }}>
        <span style={{ fontFamily: "var(--f-display)", fontWeight: 700, fontSize: "1.2rem", letterSpacing: "0.12em" }}>
          VALYRIO
        </span>
        <span
          className="brand-word"
          style={{
            fontSize: "0.62rem",
            fontWeight: 600,
            letterSpacing: "0.5em",
            color: "var(--logo-accent, var(--c-accent-ink))",
            viewTransitionName: animated ? "brand-word" : undefined,
          }}
        >
          <span className="brand-plus">PLUS</span>
          <span className="brand-store">STORE</span>
        </span>
      </span>
    </Link>
  );
}
