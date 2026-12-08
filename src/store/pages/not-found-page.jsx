import { Button } from "../components/ui/button";
import { useDocumentTitle } from "../hooks/use-document-title";

export default function NotFoundPage() {
  useDocumentTitle("Página no encontrada");
  return (
    <div className="container" style={{ textAlign: "center", paddingBlock: "var(--space-8)", display: "grid", gap: "var(--space-4)", justifyItems: "center" }}>
      <p style={{ fontFamily: "var(--f-display)", fontWeight: 800, fontSize: "clamp(6rem, 20vw, 12rem)", lineHeight: 0.8, letterSpacing: "-0.06em" }}>
        4<span style={{ color: "var(--c-accent-ink)" }}>0</span>4
      </p>
      <h1 style={{ fontSize: "var(--fs-xl)" }}>Esta página se fue de vagancia.</h1>
      <p className="text-muted">El enlace puede estar roto o la página ya no existe.</p>
      <Button to="/">Volver al inicio</Button>
    </div>
  );
}
