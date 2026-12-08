import { useCallback, useEffect, useMemo, useState } from "react";
import { Drawer } from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { toast } from "react-toastify";
import { getUsers, updateStateUser } from "../../Api/user/users";
import { getResumeOrdenes } from "../../Api/user/ordenes";
import { Avatar, ConfirmDialog, OrderStatus, PageHeader, Stat, Stats, Status } from "../components/ui";
import DataTable, { FilterSelect } from "../components/DataTable";
import { amountOf, fmtDate, fromNow, isPaid, money } from "../lib";
import { CountMoney, CountUp } from "../components/CountUp";

const fullName = (u) => `${u.nombres ?? ""} ${u.apellidos ?? ""}`.trim();
const avatarSrc = (u) =>
  u.imagenPerfil
    ? u.imagenPerfil.startsWith("http") || u.imagenPerfil.startsWith("/")
      ? u.imagenPerfil
      : `${import.meta.env.VITE_API_URL}/user/file/${u.imagenPerfil}`
    : undefined;
const isAdmin = (u) => /admin/i.test(u.rol);
const waLink = (tel) => `https://wa.me/${String(tel).replace(/\D/g, "").replace(/^(?!505)/, "505")}`;

function UserDrawer({ user, orders, onClose, onToggle }) {
  const propias = useMemo(() => (orders ?? []).filter((o) => user && o.cliente === fullName(user)), [orders, user]);
  const gastado = propias.filter(isPaid).reduce((s, o) => s + amountOf(o), 0);
  return (
    <Drawer anchor="right" open={Boolean(user)} onClose={onClose} PaperProps={{ sx: { width: { xs: "100%", sm: 440 } } }}>
      {user && (
        <div className="adm-portal" style={{ display: "flex", flexDirection: "column", blockSize: "100%" }}>
          <div className="adm-panel__head">
            <h2>Cliente</h2>
            <button type="button" className="adm-icon-btn" onClick={onClose} aria-label="Cerrar">
              <CloseRoundedIcon />
            </button>
          </div>
          <div style={{ padding: "1rem", flex: 1, overflowY: "auto" }}>
            <div className="adm-row" style={{ gap: "0.875rem" }}>
              <Avatar src={avatarSrc(user)} name={user.nombres} size={52} />
              <div>
                <div style={{ fontSize: "1.0625rem", fontWeight: 600 }}>{fullName(user)}</div>
                <div className="muted">{user.correo}</div>
                <div className="adm-row" style={{ gap: "0.75rem", marginBlockStart: 2 }}>
                  <span className="muted">{isAdmin(user) ? "Administrador" : "Cliente"}</span>
                  <Status tone={user.estado === "Activo" ? "ok" : ""}>{user.estado}</Status>
                </div>
              </div>
            </div>

            <div className="adm-row" style={{ gap: "0.5rem", marginBlock: "1rem" }}>
              <a className="adm-btn adm-btn--sm" href={`mailto:${user.correo}`}>
                Escribir correo
              </a>
              {user.telefono && (
                <a className="adm-btn adm-btn--sm" href={waLink(user.telefono)} target="_blank" rel="noreferrer">
                  WhatsApp
                </a>
              )}
            </div>

            <div className="adm-stats" style={{ gridTemplateColumns: "0.8fr 1.4fr 1fr" }}>
              <Stat label="Compras" value={propias.filter(isPaid).length} />
              <Stat label="Total comprado" value={<span className="adm-nowrap"><CountMoney value={gastado} /></span>} />
              <Stat label="Último acceso" value={<span style={{ fontSize: "0.9375rem" }}>{fromNow(user.ultimoAcceso)}</span>} />
            </div>

            <dl className="adm-doc" style={{ margin: "0 0 1rem" }}>
              <dt className="faint" style={{ fontSize: "0.75rem" }}>
                Teléfono
              </dt>
              <dd style={{ margin: "0 0 0.5rem" }}>{user.telefono || "—"}</dd>
              <dt className="faint" style={{ fontSize: "0.75rem" }}>
                Dirección
              </dt>
              <dd style={{ margin: 0 }}>{user.direccion || "—"}</dd>
            </dl>

            <h3 style={{ fontSize: "0.875rem", fontWeight: 600, margin: "0 0 0.5rem" }}>Órdenes ({propias.length})</h3>
            <ul className="adm-list adm-panel">
              {propias.length === 0 && <li className="adm-empty">Todavía no ha comprado.</li>}
              {propias.slice(0, 10).map((o) => (
                <li key={o.codigo} className="adm-row" style={{ padding: "0.6rem 0.75rem", justifyContent: "space-between" }}>
                  <div style={{ minInlineSize: 0 }}>
                    <div className="adm-clamp" style={{ WebkitLineClamp: 1 }}>
                      {o.productos}
                    </div>
                    <div className="adm-cell-sub num">
                      {fmtDate(o.fecha)} · {money(amountOf(o))}
                    </div>
                  </div>
                  <span style={{ flex: "none", whiteSpace: "nowrap" }}>
                    <OrderStatus estado={o.estado} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div style={{ padding: "0.75rem 1rem", borderBlockStart: "1px solid var(--a-border)" }}>
            <button type="button" className={`adm-btn ${user.estado === "Activo" ? "adm-btn--danger" : ""}`} style={{ inlineSize: "100%" }} onClick={() => onToggle(user)}>
              {user.estado === "Activo" ? "Desactivar cuenta" : "Reactivar cuenta"}
            </button>
          </div>
        </div>
      )}
    </Drawer>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState(null);
  const [orders, setOrders] = useState(null);
  const [rol, setRol] = useState("todos");
  const [estado, setEstado] = useState("Activo");
  const [selected, setSelected] = useState(null);
  const [toggling, setToggling] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    getUsers()
      .then((r) => setUsers(r.usuarios ?? []))
      .catch(() => setUsers([]));
  }, []);
  useEffect(() => {
    load();
    getResumeOrdenes()
      .then((r) => setOrders(r.data ?? []))
      .catch(() => setOrders([]));
  }, [load]);

  // Total comprado por cliente, solo con órdenes completadas.
  const gasto = useMemo(() => {
    const map = new Map();
    (orders ?? []).filter(isPaid).forEach((o) => map.set(o.cliente, (map.get(o.cliente) ?? 0) + amountOf(o)));
    return map;
  }, [orders]);

  const rows = useMemo(
    () =>
      (users ?? []).filter(
        (u) =>
          (rol === "todos" || (rol === "admin" ? isAdmin(u) : !isAdmin(u))) && (estado === "todos" || u.estado === estado)
      ),
    [users, rol, estado]
  );

  const kpi = useMemo(() => {
    const list = users ?? [];
    const clientes = list.filter((u) => !isAdmin(u));
    return {
      clientes: clientes.length,
      conCompra: clientes.filter((u) => gasto.get(fullName(u)) > 0).length,
      activos: list.filter((u) => u.estado === "Activo").length,
      semana: list.filter((u) => u.ultimoAcceso && Date.now() - new Date(u.ultimoAcceso) < 7 * 864e5).length,
    };
  }, [users, gasto]);

  const confirmToggle = async () => {
    const nuevo = toggling.estado === "Activo" ? "Inactivo" : "Activo";
    setBusy(true);
    try {
      await updateStateUser(nuevo, toggling.usuario_fk);
      toast.success(`Cuenta de ${fullName(toggling)} ${nuevo === "Activo" ? "reactivada" : "desactivada"}`);
      setSelected((s) => (s && s.usuario_fk === toggling.usuario_fk ? { ...s, estado: nuevo } : s));
      setToggling(null);
      load();
    } catch (e) {
      toast.error(e.message || "No se pudo actualizar la cuenta");
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    {
      id: "nombre",
      header: "Usuario",
      primary: true,
      sort: fullName,
      cell: (u) => (
        <div className="adm-row">
          <Avatar src={avatarSrc(u)} name={u.nombres} />
          <div style={{ minInlineSize: 0 }}>
            <div className="adm-cell-main">{fullName(u)}</div>
            <div className="adm-cell-sub">{u.correo}</div>
          </div>
        </div>
      ),
    },
    { id: "telefono", header: "Teléfono", cell: (u) => <span className="num">{u.telefono || "—"}</span> },
    { id: "rol", header: "Rol", sort: (u) => (isAdmin(u) ? "Admin" : "Cliente"), cell: (u) => (isAdmin(u) ? "Administrador" : "Cliente") },
    { id: "ordenes", header: "Órdenes", align: "end", sort: (u) => u.cantidadOrdenes ?? 0, cell: (u) => u.cantidadOrdenes ?? 0 },
    { id: "total", header: "Total comprado", align: "end", sort: (u) => gasto.get(fullName(u)) ?? 0, cell: (u) => money(gasto.get(fullName(u)) ?? 0) },
    {
      id: "acceso",
      header: "Último acceso",
      sort: (u) => (u.ultimoAcceso ? new Date(u.ultimoAcceso).getTime() : 0),
      cell: (u) => <span className="muted">{fromNow(u.ultimoAcceso)}</span>,
    },
    { id: "estado", header: "Estado", sort: (u) => u.estado, cell: (u) => <Status tone={u.estado === "Activo" ? "ok" : ""}>{u.estado}</Status> },
  ];

  return (
    <>
      <PageHeader title="Usuarios" subtitle="Clientes registrados en la tienda y cuentas de administración." />

      <Stats label="Resumen de usuarios">
        <Stat label="Clientes" loading={!users} value={kpi.clientes} hint={<><CountUp value={kpi.conCompra} /> ya compraron</>} />
        <Stat label="Cuentas activas" loading={!users} value={kpi.activos} />
        <Stat label="Activos esta semana" loading={!users} value={kpi.semana} hint="Iniciaron sesión en 7 días" />
      </Stats>

      <DataTable
        caption="Usuarios registrados"
        noun="usuarios"
        nounOne="usuario"
        rows={rows}
        loading={!users}
        columns={columns}
        getRowKey={(u) => u.usuario_fk}
        initialSort={{ id: "total", dir: "descending" }}
        searchText={(u) => `${fullName(u)} ${u.correo} ${u.telefono ?? ""}`}
        searchPlaceholder="Buscar por nombre, correo o teléfono"
        onRowClick={setSelected}
        rowLabel={(u) => `Ver detalles de ${fullName(u)}`}
        filters={
          <>
            <FilterSelect
              label="Rol"
              value={rol}
              onChange={setRol}
              options={[
                ["todos", "Todos"],
                ["cliente", "Clientes"],
                ["admin", "Administradores"],
              ]}
            />
            <FilterSelect
              label="Estado"
              value={estado}
              onChange={setEstado}
              options={[
                ["todos", "Todos"],
                ["Activo", "Activos"],
                ["Inactivo", "Inactivos"],
              ]}
            />
          </>
        }
      />

      <UserDrawer user={selected} orders={orders} onClose={() => setSelected(null)} onToggle={setToggling} />
      <ConfirmDialog
        open={Boolean(toggling)}
        title={toggling?.estado === "Activo" ? "Desactivar cuenta" : "Reactivar cuenta"}
        confirmLabel={toggling?.estado === "Activo" ? "Desactivar" : "Reactivar"}
        danger={toggling?.estado === "Activo"}
        busy={busy}
        onClose={() => setToggling(null)}
        onConfirm={confirmToggle}
      >
        {toggling &&
          (toggling.estado === "Activo"
            ? `${fullName(toggling)} no podrá iniciar sesión hasta que reactives su cuenta. Sus órdenes se conservan.`
            : `${fullName(toggling)} podrá volver a iniciar sesión y comprar.`)}
      </ConfirmDialog>
    </>
  );
}
