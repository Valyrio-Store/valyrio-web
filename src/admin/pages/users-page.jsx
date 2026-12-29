import { PageHeader, Stat, Stats } from "../components/ui";
import { CountUp } from "../components/count-up";
import UsersTable from "../components/users/users-table";
import UserDrawer from "../components/users/user-drawer";
import ToggleAccountDialog from "../components/users/toggle-account-dialog";
import { useUsers } from "../components/users/use-users";
import CreateUserDialog from "../components/users/create-user-dialog";
import { USE_MOCK } from "../../config/app";
import { useContext, useState } from "react";
import { AuthContext } from "../../auth/auth-context";
import ChangeRoleDialog from "../components/users/change-role-dialog";

/** Clientes y administradores: indicadores, tabla con filtros y detalle de cada uno. */
export default function UsersPage() {
  const { users, orders, gasto, kpi, selected, setSelected, toggling, setToggling, busy, confirmToggle, reload, changingRole, setChangingRole, confirmRole } = useUsers();
  const { user: currentUserId } = useContext(AuthContext);
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader
        title="Usuarios"
        subtitle="Clientes registrados, administradores y motorizados."
      />

      <Stats label="Resumen de usuarios">
        <Stat label="Clientes" loading={!users} value={kpi.clientes} hint={<><CountUp value={kpi.conCompra} /> ya compraron</>} />
        <Stat label="Cuentas activas" loading={!users} value={kpi.activos} />
        <Stat label="Activos esta semana" loading={!users} value={kpi.semana} hint="Iniciaron sesión en 7 días" />
      </Stats>

      <UsersTable users={users} gasto={gasto} onSelect={setSelected} onAdd={USE_MOCK ? undefined : () => setCreating(true)} />

      <UserDrawer user={selected} orders={orders} onClose={() => setSelected(null)} onToggle={setToggling} currentUserId={currentUserId} onChangeRole={USE_MOCK ? undefined : (user, role) => setChangingRole({ user, role })} />
      <ChangeRoleDialog change={changingRole} busy={busy} onClose={() => setChangingRole(null)} onConfirm={confirmRole} />
      <CreateUserDialog open={creating} onClose={() => setCreating(false)} onCreated={reload} />
      <ToggleAccountDialog user={toggling} busy={busy} onClose={() => setToggling(null)} onConfirm={confirmToggle} />
    </>
  );
}
