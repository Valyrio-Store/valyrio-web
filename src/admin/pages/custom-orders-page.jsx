import { useState } from "react";
import { PageHeader, Stat, Stats } from "../components/ui";
import Segmented from "../components/segmented";
import { CountMoney, CountUp } from "../components/count-up";
import CustomOrdersBoard from "../components/custom-orders/custom-orders-board";
import CustomOrdersTable from "../components/custom-orders/custom-orders-table";
import DeliverConfirmDialog from "../components/custom-orders/deliver-confirm-dialog";
import { useCustomOrders } from "../components/custom-orders/use-custom-orders";

const VIEWS = [
  ["tablero", "Tablero"],
  ["lista", "Lista"],
];

/** Encargos de camisetas: tablero por etapas o lista con filtros. */
export default function CustomOrdersPage() {
  const { encargos, error, kpi, busy, confirm, setConfirm, move, requestMove } = useCustomOrders();
  const [vista, setVista] = useState("tablero");
  const [q, setQ] = useState("");
  const [etapa, setEtapa] = useState("abiertos");
  const [pago, setPago] = useState("todos");

  const showDelivered = () => {
    setVista("lista");
    setEtapa("entregado");
  };

  return (
    <>
      <PageHeader
        title="Encargos"
        subtitle="Camisetas por encargo, desde la confirmación hasta la entrega, con el saldo pendiente."
        actions={<Segmented label="Vista" value={vista} onChange={setVista} options={VIEWS} />}
      />

      {error && (
        <p className="adm-panel adm-panel__body muted" style={{ marginBlockEnd: "1.25rem" }}>
          {error}. Esta vista funciona con los datos de prueba (VITE_USE_MOCK).
        </p>
      )}

      <Stats label="Resumen de encargos">
        <Stat label="Saldo por cobrar" loading={!encargos} value={<CountMoney value={kpi.saldo} />} hint="Se cobra al entregar" />
        <Stat label="En curso" loading={!encargos} value={kpi.abiertos} />
        <Stat label="Entregan esta semana" loading={!encargos} value={kpi.semana} />
        <Stat
          label="Atrasados"
          loading={!encargos}
          value={kpi.atrasados ? <span style={{ color: "var(--a-bad)" }}><CountUp value={kpi.atrasados} /></span> : 0}
          hint={kpi.atrasados ? "Avisa al cliente" : "Ninguno"}
        />
      </Stats>

      {vista === "lista" ? (
        <CustomOrdersTable encargos={encargos} etapa={etapa} onEtapaChange={setEtapa} pago={pago} onPagoChange={setPago} busy={busy} onMove={requestMove} />
      ) : (
        <CustomOrdersBoard encargos={encargos} q={q} onQueryChange={setQ} busy={busy} onMove={requestMove} onShowDelivered={showDelivered} />
      )}

      <DeliverConfirmDialog confirm={confirm} busy={Boolean(busy)} onClose={() => setConfirm(null)} onConfirm={() => move(confirm.o, confirm.to)} />
    </>
  );
}
