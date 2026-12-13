import { PageHeader, Stat, Stats } from "../components/ui";
import { CountUp } from "../components/count-up";
import UsersTable from "../components/users/users-table";
import UserDrawer from "../components/users/user-drawer";
import ToggleAccountDialog from "../components/users/toggle-account-dialog";
import { useUsers } from "../components/users/use-users";
import CreateUserDialog from "../components/users/create-user-dialog";
import { USE_MOCK } from "../../config/app";
import { useState } from "react";

/** Clientes y administradores: indicadores, tabla con filtros y detalle de cada uno. */
export default function UsersPage() {
  const { users, orders, gasto, kpi, selected, setSelected, toggling, setToggling, busy, confirmToggle, reload } = useUsers();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader
        title="Usuarios"
        subtitle="Clientes registrados, administradores y motorizados."
        actions={!USE_MOCK && <button type="button" className="adm-btn adm-btn--primary" onClick={() => setCreating(true)}>Nuevo administrador o motorizado</button>}
      />

      <Stats label="Resumen de usuarios">
        <Stat label="Clientes" loading={!users} value={kpi.clientes} hint={<><CountUp value={kpi.conCompra} /> ya compraron</>} />
        <Stat label="Cuentas activas" loading={!users} value={kpi.activos} />
        <Stat label="Activos esta semana" loading={!users} value={kpi.semana} hint="Iniciaron sesión en 7 días" />
      </Stats>

      <UsersTable users={users} gasto={gasto} onSelect={setSelected} />

      <UserDrawer user={selected} orders={orders} onClose={() => setSelected(null)} onToggle={setToggling} />
      <CreateUserDialog open={creating} onClose={() => setCreating(false)} onCreated={reload} />
      <ToggleAccountDialog user={toggling} busy={busy} onClose={() => setToggling(null)} onConfirm={confirmToggle} />
    </>
  );
}
