import { Api, unwrap } from "./base-api";

/** Resumen de ventas de la API → forma que usa el dashboard (`ventasDiarias`, `totalSemanal`…). */
export const getStats = async () => {
  const s = unwrap(await Api.get("/reports/sales-summary"));
  const map = (rows, key) => rows.map((r) => ({ [key]: r.period, total: Number(r.total), ordenes: r.orders }));
  return {
    ok: true,
    data: {
      ventasDiarias: map(s.daily, "fecha"),
      totalDiario: Number(s.dailyTotal),
      ventasSemanales: map(s.weekly, "semana"),
      totalSemanal: Number(s.weeklyTotal),
      ventasMensuales: map(s.monthly, "mes"),
      totalMensual: Number(s.monthlyTotal),
      ventasTotales: Number(s.allTimeTotal),
    },
  };
};

/** Reporte quincenal de la API → forma que muestra el diálogo del admin. */
export const generateReport = async () => {
  const r = unwrap(await Api.post("/reports/biweekly"));
  return {
    reporte_pk: r.id,
    codigo: r.code,
    fecha_generacion: r.generatedAt,
    desde: r.from,
    hasta: r.to,
    totalVentas: Number(r.totalSales),
    productosVendidos: r.unitsSold,
    ordenesProcesadas: r.ordersProcessed,
    promedioDiario: Number(r.dailyAverage),
    ventasDiarias: r.dailySales.map((d) => ({ fecha: d.date, totalVentas: Number(d.totalSales) })),
    productosAnalisis: r.productBreakdown.map((p) => ({
      nombreProducto: p.productName,
      cantidadVendida: p.quantitySold,
      montoTotal: Number(p.totalAmount),
      porcentaje: Number(p.percentage),
    })),
  };
};
