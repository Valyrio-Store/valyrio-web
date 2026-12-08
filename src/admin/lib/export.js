/** Descarga filas como CSV (abre bien en Excel con acentos). */
export function downloadCsv(filename, rows) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(esc).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Imprime (o guarda como PDF) solo un elemento. Copia los estilos de la página a un iframe,
 * así los gráficos SVG y los estilos de MUI salen igual que en pantalla.
 */
export function printElement(el, title = "Valyrio Plus") {
  if (!el) return;
  const css = [...document.styleSheets]
    .map((s) => {
      try {
        return [...s.cssRules].map((r) => r.cssText).join("\n");
      } catch {
        return "";
      }
    })
    .join("\n");
  const iframe = document.createElement("iframe");
  Object.assign(iframe.style, { position: "fixed", right: 0, bottom: 0, width: 0, height: 0, border: 0 });
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument;
  doc.open();
  doc.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><base href="${location.origin}/">
<title>${title}</title><style>${css}</style>
<style>@page{margin:14mm} html,body{background:#fff!important;margin:0} *{-webkit-print-color-adjust:exact;print-color-adjust:exact} .no-print{display:none!important}
.MuiBarElement-root{fill:#3f3f3a!important} .MuiChartsGrid-line,.MuiChartsAxis-line,.MuiChartsAxis-tick{stroke:#e4e3df!important} .MuiChartsAxis-tickLabel{fill:#85847d!important}</style>
</head><body class="adm-portal">${el.outerHTML}</body></html>`);
  doc.close();
  setTimeout(() => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => iframe.remove(), 1500);
  }, 450);
}
