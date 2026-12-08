import { Stat, Stats } from "../ui";
import { Delta, Money, Num } from "./figures";

/** Franja de ventas: hoy, 7 días, 30 días y ticket promedio. */
export default function SalesStats({ kpi, paused }) {
  return (
    <Stats label="Ventas">
      <Stat
        label="Ventas de hoy"
        loading={!kpi}
        value={kpi && <Money paused={paused} v={kpi.hoy.total} />}
        hint={kpi && (
          <>
            <Num paused={paused} v={kpi.hoy.count} /> {kpi.hoy.count === 1 ? "orden pagada" : "órdenes pagadas"}
          </>
        )}
      />
      <Stat label="Últimos 7 días" loading={!kpi} value={kpi && <Money paused={paused} v={kpi.d7.total} />} hint={kpi && <Delta now={kpi.d7.total} before={kpi.prev7.total} />} />
      <Stat
        label="Últimos 30 días"
        loading={!kpi}
        value={kpi && <Money paused={paused} v={kpi.d30.total} />}
        hint={kpi && (
          <>
            <Num paused={paused} v={kpi.d30.count} /> órdenes pagadas
          </>
        )}
      />
      <Stat label="Ticket promedio" loading={!kpi} value={kpi && <Money paused={paused} v={kpi.d30.count ? Math.round(kpi.d30.total / kpi.d30.count) : 0} />} hint="Últimos 30 días" />
    </Stats>
  );
}
