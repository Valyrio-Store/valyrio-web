import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import dayjs from "dayjs";
import { PageHeader } from "../components/ui";
import ReportDialog from "../components/report-dialog";
import SalesStats from "../components/dashboard/sales-stats";
import SalesPanel from "../components/dashboard/sales-panel";
import TasksPanel from "../components/dashboard/tasks-panel";
import RecentOrdersPanel from "../components/dashboard/recent-orders-panel";
import { useDashboardData } from "../components/dashboard/use-dashboard-data";

/** Resumen: ventas, gráfico, pendientes y últimas órdenes. */
export default function DashboardPage() {
  const { user, intro } = useOutletContext() ?? {};
  const { stats, orders, kpi, tareas } = useDashboardData();
  const [report, setReport] = useState(false);

  return (
    <>
      <PageHeader
        title="Resumen"
        subtitle={`${user?.persona?.nombres ? `Hola, ${user.persona.nombres}. ` : ""}Datos al ${dayjs().format("D [de] MMMM, HH:mm")}.`}
        actions={
          <button type="button" className="adm-btn" onClick={() => setReport(true)}>
            <DescriptionOutlinedIcon /> Reporte de 15 días
          </button>
        }
      />

      <SalesStats kpi={kpi} paused={intro} />

      <div className="adm-grid-2">
        <SalesPanel stats={stats} paused={intro} />
        <TasksPanel tareas={tareas} paused={intro} />
      </div>

      <RecentOrdersPanel orders={orders} />

      <ReportDialog open={report} onClose={() => setReport(false)} />
    </>
  );
}
