import { BarChart } from "@mui/x-charts/BarChart";
import dayjs from "dayjs";
import { money } from "../lib";
import { PALETTES } from "../theme";
import { useColorMode } from "../../lib/colorMode";

/**
 * Ventas por día con todos los días del rango (los días sin ventas cuentan como 0,
 * así el gráfico no "salta" fechas). `ventas`: [{ fecha: "YYYY-MM-DD", total }].
 */
export function fillDays(ventas = [], days = 30, end = dayjs()) {
  const map = new Map(ventas.map((v) => [dayjs(v.fecha).format("YYYY-MM-DD"), Number(v.total ?? v.totalVentas ?? 0)]));
  return Array.from({ length: days }, (_, i) => {
    const d = end.subtract(days - 1 - i, "day");
    return { fecha: d, total: map.get(d.format("YYYY-MM-DD")) ?? 0 };
  });
}

export default function SalesChart({ ventas, days = 30, end, height = 280, color }) {
  const P = PALETTES[useColorMode().mode];
  const data = fillDays(ventas, days, end ? dayjs(end) : undefined);
  return (
    <BarChart
      height={height}
      margin={{ left: 4, right: 10, top: 16, bottom: 4 }}
      xAxis={[
        {
          scaleType: "band",
          data: data.map((d) => d.fecha.format("DD/MM")),
          tickLabelStyle: { fontSize: 11, fill: P.text3 },
          tickInterval: (_, i) => days <= 15 || i % 3 === 0,
        },
      ]}
      yAxis={[{ width: 76, valueFormatter: (v) => money(v), tickLabelStyle: { fontSize: 11, fill: P.text3 } }]}
      series={[{ data: data.map((d) => d.total), color: color ?? P.bar, label: "Ventas", valueFormatter: (v) => money(v) }]}
      hideLegend
      borderRadius={2}
      grid={{ horizontal: true }}
      sx={{ "& text": { fontFamily: "var(--a-font) !important" }, "& .MuiChartsGrid-line": { stroke: P.border }, "& .MuiChartsAxis-line, & .MuiChartsAxis-tick": { stroke: P.border } }}
    />
  );
}
