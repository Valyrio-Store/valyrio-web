import { money } from "../../lib/format";

/** Ganancia por unidad y margen, con una barra de color según qué tan sano es. */
export default function MarginMeter({ price, cost }) {
  const p = Number(price) || 0;
  const c = Number(cost) || 0;
  if (!p || cost === "") {
    return <div className="pd-margin pd-margin--empty">Agrega precio y costo para calcular el margen.</div>;
  }
  const gain = p - c;
  const pct = (gain / p) * 100;
  const tone = pct < 20 ? "bad" : pct < 35 ? "warn" : "ok";
  const msg = pct < 0 ? "Pierdes dinero en cada venta" : pct < 20 ? "Margen bajo" : pct < 35 ? "Margen aceptable" : "Buen margen";
  return (
    <div className={`pd-margin pd-margin--${tone}`}>
      <div className="pd-margin__nums">
        <div>
          <span className="faint">Ganancia por unidad</span>
          <b className="num">{money(gain)}</b>
        </div>
        <div style={{ textAlign: "end" }}>
          <span className="faint">Margen</span>
          <b className="num">{pct.toFixed(0)}%</b>
        </div>
      </div>
      <div className="pd-margin__bar" aria-hidden="true">
        <span style={{ inlineSize: `${Math.max(0, Math.min(100, pct))}%` }} />
      </div>
      <span className="pd-margin__msg">{msg}</span>
    </div>
  );
}
