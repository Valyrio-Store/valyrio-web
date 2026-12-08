import { useEffect, useRef, useState } from "react";
import { Dialog, DialogActions, DialogContent } from "@mui/material";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import dayjs from "dayjs";
import { generateReport } from "../../api/stats";
import { BRAND } from "../../config/app";
import { LogoMark } from "../../store/components/layout/logo";
import SalesChart from "./sales-chart";
import { Stat } from "./ui";
import { fmtDate, money } from "../lib/format";
import { printElement } from "../lib/export";
import { CountMoney } from "./count-up";

/** Reporte de los últimos 15 días: resumen, ventas por día y productos vendidos. */
export default function ReportDialog({ open, onClose }) {
  const [reporte, setReporte] = useState(null);
  const [error, setError] = useState(null);
  const ref = useRef();

  useEffect(() => {
    if (!open || reporte) return;
    setError(null);
    generateReport()
      .then((r) => setReporte({ ...r, productosAnalisis: [...(r.productosAnalisis ?? [])].sort((a, b) => b.montoTotal - a.montoTotal) }))
      .catch(() => setError("No se pudo generar el reporte."));
  }, [open, reporte]);

  const dias = reporte ? dayjs(reporte.hasta).diff(dayjs(reporte.desde), "day") + 1 : 15;
  const ticket = reporte?.ordenesProcesadas ? reporte.totalVentas / reporte.ordenesProcesadas : 0;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth scroll="paper" aria-label="Reporte de ventas">
      <DialogContent className="adm-portal" sx={{ p: { xs: 2.5, sm: 4 } }}>
        {error ? (
          <p className="adm-empty">{error}</p>
        ) : !reporte ? (
          <div style={{ display: "grid", gap: 12 }}>
            {[40, 70, 220].map((h) => (
              <span key={h} className="adm-skel" style={{ blockSize: h }} />
            ))}
          </div>
        ) : (
          <article ref={ref} className="adm-doc">
            <header className="adm-row" style={{ justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
              <div className="adm-row">
                <LogoMark size={40} />
                <div>
                  <b>{BRAND.name}</b>
                  <div className="muted">Reporte de ventas</div>
                </div>
              </div>
              <div style={{ textAlign: "end" }}>
                <h2>
                  {fmtDate(reporte.desde, "DD MMM")} – {fmtDate(reporte.hasta, "DD MMM YYYY")}
                </h2>
                <div className="muted">
                  {dias} días · <span className="mono">{reporte.codigo}</span>
                </div>
              </div>
            </header>

            <div className="adm-stats" style={{ marginBlock: "1.5rem" }}>
              <Stat label="Ventas" value={<CountMoney value={reporte.totalVentas} />} hint={<><CountMoney value={Math.round(reporte.totalVentas / dias)} /> por día</>} />
              <Stat label="Órdenes pagadas" value={reporte.ordenesProcesadas} />
              <Stat label="Ticket promedio" value={<CountMoney value={Math.round(ticket)} />} />
              <Stat label="Unidades vendidas" value={reporte.productosVendidos} />
            </div>

            <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, margin: "0 0 0.25rem" }}>Ventas por día</h3>
            <SalesChart ventas={reporte.ventasDiarias} days={dias} end={reporte.hasta} height={220} />

            <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, margin: "1.25rem 0 0.5rem" }}>Productos vendidos</h3>
            <table>
              <thead>
                <tr>
                  <th scope="col">Producto</th>
                  <th scope="col" data-align="end">
                    Unidades
                  </th>
                  <th scope="col" data-align="end">
                    Monto
                  </th>
                  <th scope="col" style={{ inlineSize: "28%" }}>
                    Participación
                  </th>
                </tr>
              </thead>
              <tbody>
                {reporte.productosAnalisis.map((p) => {
                  const share = reporte.totalVentas ? (p.montoTotal / reporte.totalVentas) * 100 : 0;
                  return (
                    <tr key={p.nombreProducto}>
                      <td>{p.nombreProducto}</td>
                      <td data-align="end">{p.cantidadVendida}</td>
                      <td data-align="end">{money(p.montoTotal)}</td>
                      <td>
                        <div className="adm-row">
                          <div className="adm-bar" style={{ flex: 1 }}>
                            <span style={{ inlineSize: `${Math.min(100, share)}%` }} />
                          </div>
                          <span className="num muted" style={{ inlineSize: "3rem", textAlign: "end" }}>
                            {share.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="faint" style={{ marginBlockStart: "1.5rem", fontSize: "0.75rem" }}>
              Generado el {fmtDate(reporte.fecha_generacion, "DD/MM/YYYY HH:mm")}. Solo incluye órdenes completadas.
            </p>
          </article>
        )}
      </DialogContent>
      <DialogActions className="adm-portal" sx={{ px: 3, pb: 2.5, gap: 1 }}>
        {reporte && (
          <button type="button" className="adm-btn adm-btn--ghost" style={{ marginInlineEnd: "auto" }} onClick={() => setReporte(null)}>
            Volver a generar
          </button>
        )}
        <button type="button" className="adm-btn" onClick={onClose}>
          Cerrar
        </button>
        <button type="button" className="adm-btn adm-btn--primary" disabled={!reporte} onClick={() => printElement(ref.current, `Reporte ${reporte?.codigo ?? ""}`)}>
          <PrintOutlinedIcon /> Imprimir / PDF
        </button>
      </DialogActions>
    </Dialog>
  );
}
