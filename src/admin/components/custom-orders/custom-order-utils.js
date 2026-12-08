import dayjs from "dayjs";
import { ETAPAS, etapaIndex } from "../../lib/orders";

/** Texto del botón para avanzar a cada etapa (entregar tiene su propio texto). */
export const ACCION = { produccion: "A producción", listo: "Marcar listo" };

export const cliente = (o) => (o.usuario?.persona ? `${o.usuario.persona.nombres} ${o.usuario.persona.apellidos}` : o.payerName);
export const atrasado = (o) => o.etapa !== "entregado" && o.entregaHasta && dayjs(o.entregaHasta).isBefore(dayjs(), "day");
export const etapaDe = (o) => ETAPAS[etapaIndex(o.etapa)];
export const etapaId = (o) => o.etapa ?? "confirmado";
export const conSaldo = (o) => Number(o.saldo) > 0;

/** Texto en el que se busca: cliente, orden, camisetas y dorsales. */
export const texto = (o) => [cliente(o), o.orderId, ...o.ordenItem.map((i) => `${i.producto.nombre} ${i.personalizacion?.nombre ?? ""} ${i.personalizacion?.numero ?? ""}`)].join(" ");

/** Indicadores de encargos abiertos. */
export function customOrderKpis(encargos) {
  const abiertos = (encargos ?? []).filter((o) => o.etapa !== "entregado");
  return {
    abiertos: abiertos.length,
    atrasados: abiertos.filter(atrasado).length,
    semana: abiertos.filter((o) => o.entregaHasta && dayjs(o.entregaHasta).isBefore(dayjs().add(7, "day"))).length,
    saldo: abiertos.reduce((s, o) => s + Number(o.saldo || 0), 0),
  };
}
