import { db, delay } from "./db";

// Fecha local (YYYY-MM-DD). toISOString() usaría UTC y movería las ventas de la noche al día siguiente.
const iso = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};
const sumBy = (orders, keyFn) => {
  const map = new Map();
  orders.forEach((o) => {
    const k = keyFn(new Date(o.createdAt));
    const prev = map.get(k) || { total: 0, ordenes: 0 };
    map.set(k, { total: prev.total + o.total, ordenes: prev.ordenes + 1 });
  });
  return [...map.entries()].sort(([a], [b]) => (a > b ? 1 : -1));
};
// Solo las órdenes completadas cuentan como venta (las fallidas y pendientes no son ingreso).
const pagadas = () => db.orders.filter((o) => o.estado === "COMPLETED");
const since = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return pagadas().filter((o) => new Date(o.createdAt) >= d);
};
const week = (d) => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return `${t.getUTCFullYear()}-W${String(Math.ceil(((t - y) / 864e5 + 1) / 7)).padStart(2, "0")}`;
};
const round = (n) => Math.round(n * 100) / 100;

export const getStats = async () => {
  await delay();
  const diarias = sumBy(since(30), iso).map(([fecha, v]) => ({ fecha, total: round(v.total), ordenes: v.ordenes }));
  const semanales = sumBy(since(28), week).map(([semana, v]) => ({ semana, total: round(v.total), ordenes: v.ordenes }));
  const mensuales = sumBy(since(365), (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`).map(
    ([mes, v]) => ({ mes, total: round(v.total), ordenes: v.ordenes })
  );
  const total = (arr) => round(arr.reduce((s, x) => s + x.total, 0));
  return {
    ok: true,
    data: {
      ventasDiarias: diarias,
      totalDiario: total(diarias),
      ventasSemanales: semanales,
      totalSemanal: total(semanales),
      ventasMensuales: mensuales,
      totalMensual: total(mensuales),
      ventasTotales: round(pagadas().reduce((s, o) => s + o.total, 0)),
    },
  };
};

export const generateReport = async () => {
  await delay(700);
  const hasta = new Date();
  const desde = new Date();
  desde.setDate(hasta.getDate() - 14);
  const ordenes = pagadas().filter((o) => new Date(o.createdAt) >= desde);
  const totalVentas = round(ordenes.reduce((s, o) => s + o.total, 0));
  const productos = new Map();
  let unidades = 0;
  ordenes.forEach((o) =>
    o.ordenItem.forEach((it) => {
      const prev = productos.get(it.producto.nombre) || { cantidad: 0, monto: 0 };
      productos.set(it.producto.nombre, { cantidad: prev.cantidad + it.cantidad, monto: prev.monto + it.subtotal_usd });
      unidades += it.cantidad;
    })
  );
  return {
    reporte_pk: 1,
    codigo: `RQ-${Date.now()}`,
    fecha_generacion: new Date().toISOString(),
    desde: desde.toISOString(),
    hasta: hasta.toISOString(),
    totalVentas,
    productosVendidos: unidades,
    ordenesProcesadas: ordenes.length,
    promedioDiario: totalVentas / 15,
    ventasDiarias: sumBy(ordenes, iso).map(([fecha, v]) => ({ fecha, totalVentas: round(v.total) })),
    productosAnalisis: [...productos.entries()].map(([nombreProducto, v]) => ({
      nombreProducto,
      cantidadVendida: v.cantidad,
      montoTotal: round(v.monto),
      porcentaje: unidades ? (v.cantidad / unidades) * 100 : 0,
    })),
  };
};
