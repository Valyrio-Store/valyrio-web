import { useId, useState } from "react";
import { BarChart } from "@mui/x-charts/BarChart";
import { LineChart } from "@mui/x-charts/LineChart";
import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";
import ShowChartRoundedIcon from "@mui/icons-material/ShowChartRounded";
import StackedLineChartRoundedIcon from "@mui/icons-material/StackedLineChartRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import dayjs from "dayjs";
import { money } from "../lib/format";
import { PALETTES } from "../theme";
import { useColorMode } from "../../lib/color-mode";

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

/** Tipos de gráfico disponibles. */
export const CHART_TYPES = [
  { id: "barras", label: "Barras", icon: <BarChartRoundedIcon />, hint: "Ventas de cada día" },
  { id: "lineas", label: "Líneas", icon: <ShowChartRoundedIcon />, hint: "Tendencia día a día" },
  { id: "area", label: "Área", icon: <StackedLineChartRoundedIcon />, hint: "Tendencia con relleno" },
  { id: "acumulado", label: "Acumulado", icon: <TrendingUpRoundedIcon />, hint: "Total sumado a lo largo del período" },
];
const KEY = "valyrio-admin-sales-chart";

/** Tipo de gráfico elegido, recordado en este navegador. */
export function useChartType(initial = "barras") {
  const [type, setType] = useState(() => {
    try {
      const v = localStorage.getItem(KEY);
      return CHART_TYPES.some((t) => t.id === v) ? v : initial;
    } catch {
      return initial;
    }
  });
  const change = (v) => {
    setType(v);
    try {
      localStorage.setItem(KEY, v);
    } catch {
      /* sin almacenamiento: solo dura esta sesión */
    }
  };
  return [type, change];
}

/** Selector segmentado. En pantallas angostas muestra solo los íconos. */
export function ChartTypePicker({ value, onChange }) {
  return (
    <div className="adm-seg adm-seg--icons" role="group" aria-label="Tipo de gráfico">
      {CHART_TYPES.map((t) => (
        <button key={t.id} type="button" aria-pressed={value === t.id} title={t.hint} onClick={() => onChange(t.id)}>
          {t.icon}
          <span className="adm-seg__label">{t.label}</span>
        </button>
      ))}
    </div>
  );
}

export default function SalesChart({ ventas, days = 30, end, height = 280, color, type = "barras" }) {
  const P = PALETTES[useColorMode().mode];
  const gid = `sales-${useId().replace(/:/g, "")}`;
  const data = fillDays(ventas, days, end ? dayjs(end) : undefined);
  const labels = data.map((d) => d.fecha.format("DD/MM"));
  const ink = color ?? P.bar;

  let run = 0;
  const values = type === "acumulado" ? data.map((d) => (run += d.total)) : data.map((d) => d.total);

  const common = {
    height,
    margin: { left: 4, right: 10, top: 16, bottom: 4 },
    yAxis: [{ width: 76, min: 0, valueFormatter: (v) => money(v), tickLabelStyle: { fontSize: 11, fill: P.text3 } }],
    hideLegend: true,
    grid: { horizontal: true },
    sx: {
      "& text": { fontFamily: "var(--a-font) !important" },
      "& .MuiChartsGrid-line": { stroke: P.border },
      "& .MuiChartsAxis-line, & .MuiChartsAxis-tick": { stroke: P.border },
    },
  };
  const xTicks = { tickLabelStyle: { fontSize: 11, fill: P.text3 }, tickInterval: (_, i) => days <= 15 || i % 3 === 0 };

  if (type === "barras") {
    return (
      <BarChart
        {...common}
        xAxis={[{ scaleType: "band", data: labels, ...xTicks }]}
        series={[{ data: values, color: ink, label: "Ventas", valueFormatter: (v) => money(v) }]}
        borderRadius={2}
      />
    );
  }

  const filled = type === "area" || type === "acumulado";
  return (
    <LineChart
      {...common}
      xAxis={[{ scaleType: "point", data: labels, ...xTicks }]}
      series={[
        {
          data: values,
          color: ink,
          label: type === "acumulado" ? "Acumulado" : "Ventas",
          valueFormatter: (v) => money(v),
          curve: type === "acumulado" ? "monotoneX" : "linear",
          area: filled,
          showMark: type === "lineas" ? ({ index }) => values[index] > 0 : false,
        },
      ]}
      sx={{
        ...common.sx,
        "& .MuiLineElement-root": { strokeWidth: 2 },
        "& .MuiAreaElement-root": { fill: `url(#${gid})` },
        "& .MuiMarkElement-root": { fill: "var(--a-surface)", strokeWidth: 2 },
      }}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ink} stopOpacity={0.32} />
          <stop offset="100%" stopColor={ink} stopOpacity={0.02} />
        </linearGradient>
      </defs>
    </LineChart>
  );
}
