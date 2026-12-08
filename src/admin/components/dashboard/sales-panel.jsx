import { Panel } from "../ui";
import SalesChart, { ChartTypePicker, useChartType } from "../sales-chart";
import { Money } from "./figures";

/** Gráfico de ventas por día de los últimos 30 días, con selector de tipo de gráfico. */
export default function SalesPanel({ stats, paused }) {
  const [chartType, setChartType] = useChartType();
  return (
    <Panel
      title="Ventas por día, últimos 30 días"
      action={
        <div className="adm-chart-tools">
          {stats?.totalDiario != null && (
            <span className="muted num">
              <Money paused={paused} v={stats.totalDiario} />
            </span>
          )}
          <ChartTypePicker value={chartType} onChange={setChartType} />
        </div>
      }
    >
      {stats ? <SalesChart ventas={stats.ventasDiarias} days={30} height={260} type={chartType} /> : <span className="adm-skel" style={{ blockSize: 260 }} />}
    </Panel>
  );
}
