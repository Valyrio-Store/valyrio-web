import { useEffect, useMemo, useState } from "react";
import "../styles/shipping.css";
import { getAdminShippingZones, getCargoRoutes } from "../../api/shipping";
import { PageHeader } from "../components/ui";

const VISIBLE = 12;
const kg = (n) => `${Number(n)} kg`;
const cordobas = (n) => `C$ ${Number(n).toLocaleString("es-NI", { maximumFractionDigits: 2 })}`;

/** Bandas de peso de una ruta, con el límite inferior derivado del anterior (0.01, 5.01, …). */
function bands(tiers) {
  return tiers.map((tier, i) => {
    const from = i === 0 ? 0.01 : tiers[i - 1].maxKg + 0.01;
    return { label: `${from.toFixed(2)} – ${kg(tier.maxKg)}`, price: tier.priceNio };
  });
}

function RouteCard({ route, zones, query }) {
  const [all, setAll] = useState(false);
  const matches = useMemo(() => zones.filter((z) => z.name.toLowerCase().includes(query)), [zones, query]);
  const shown = all || query ? matches : matches.slice(0, VISIBLE);
  const lastBand = route.rate.tiers.at(-1);

  return (
    <article className="sh-card" aria-labelledby={`route-${route.id}`}>
      <header className="sh-card-head">
        <div>
          <h3 id={`route-${route.id}`}>{route.name}</h3>
          <span className="sh-code">{route.code}</span>
        </div>
        <span className="sh-count">{zones.length} destinos</span>
      </header>

      <table className="sh-bands">
        <thead>
          <tr>
            <th scope="col">Peso del pedido</th>
            <th scope="col" className="sh-num">Precio</th>
          </tr>
        </thead>
        <tbody>
          {bands(route.rate.tiers).map((band) => (
            <tr key={band.label}>
              <td>{band.label}</td>
              <td className="sh-num">{cordobas(band.price)}</td>
            </tr>
          ))}
          <tr className="sh-extra">
            <td>Cada kilo extra (después de {kg(lastBand.maxKg)})</td>
            <td className="sh-num">{cordobas(route.rate.extraKgNio)}</td>
          </tr>
        </tbody>
      </table>

      <div className="sh-dest" aria-label={`Destinos de ${route.name}`}>
        {shown.map((z) => (
          <span key={z.id} className="sh-chip">{z.name}</span>
        ))}
        {shown.length === 0 && <span className="muted">Ningún destino coincide.</span>}
      </div>
      {!query && zones.length > VISIBLE && (
        <button type="button" className="sh-more" onClick={() => setAll((v) => !v)} aria-expanded={all}>
          {all ? "Ver menos" : `Ver los ${zones.length} destinos`}
        </button>
      )}
    </article>
  );
}

/** Tarifas de Cargo Trans: por ruta, el precio según el peso del pedido y los destinos de cada ruta. */
export default function ShippingPage() {
  const [routes, setRoutes] = useState(null);
  const [zones, setZones] = useState([]);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    Promise.all([getCargoRoutes(), getAdminShippingZones()])
      .then(([r, z]) => {
        setRoutes(r);
        setZones(z);
      })
      .catch((e) => setError(e.message || "No se pudieron cargar las tarifas"));
  }, []);

  const q = query.trim().toLowerCase();
  const byRoute = useMemo(() => {
    const map = new Map();
    for (const z of zones) {
      if (z.routeId == null) continue;
      if (!map.has(z.routeId)) map.set(z.routeId, []);
      map.get(z.routeId).push(z);
    }
    return map;
  }, [zones]);
  const total = [...byRoute.values()].reduce((sum, list) => sum + list.length, 0);

  return (
    <div className="sh-page">
      <PageHeader title="Envíos" subtitle="Tarifas de Cargo Trans por peso del pedido. Vigencia octubre 2025 – octubre 2026." />
      {error && <p className="adm-empty" role="alert">{error}</p>}

      {!error && routes === null && (
        <div className="sh-grid" aria-busy="true" aria-label="Cargando tarifas">
          {[0, 1, 2].map((i) => <span key={i} className="adm-skel sh-sk" />)}
        </div>
      )}

      {routes && (
        <>
          <div className="sh-toolbar">
            <p className="muted">
              {routes.length} rutas · {total} destinos. El precio es por el peso de todo el pedido. Los destinos que no aparecen aquí se cotizan por escrito.
            </p>
            <input
              className="adm-input sh-search"
              type="search"
              placeholder="Buscar un destino o barrio"
              aria-label="Buscar destino"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="sh-grid">
            {routes.map((route) => (
              <RouteCard key={route.id} route={route} zones={byRoute.get(route.id) ?? []} query={q} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
