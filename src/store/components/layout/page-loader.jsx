export function PageLoader() {
  return (
    <div role="status" aria-live="polite" style={{ minHeight: "60vh", display: "grid", placeItems: "center" }}>
      <span className="visually-hidden">Cargando…</span>
      <span
        aria-hidden="true"
        style={{
          width: 28,
          height: 28,
          border: "2px solid var(--c-ink)",
          borderRightColor: "transparent",
          borderRadius: "50%",
          animation: "spin 700ms linear infinite",
        }}
      />
      <style>{"@keyframes spin{to{transform:rotate(360deg)}}"}</style>
    </div>
  );
}
