import { useMemo, useState } from "react";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import DataTable from "../data-table/data-table";
import FilterSelect from "../filter-select";
import { Avatar } from "../ui";
import { fromNow, money } from "../../lib/format";
import UserStatus from "./user-status";
import { avatarSrc, fullName, isAdmin, isCourier, roleLabel, waLink } from "./user-utils";

const ROL_OPTIONS = [
  ["todos", "Todos"],
  ["cliente", "Clientes"],
  ["admin", "Administradores"],
  ["courier", "Motorizados"],
];
const ESTADO_OPTIONS = [
  ["todos", "Todos"],
  ["Activo", "Activos"],
  ["Inactivo", "Inactivos"],
];

/** Tabla de usuarios con filtros por rol y estado. */
export default function UsersTable({ users, gasto, onSelect, onAdd }) {
  const [rol, setRol] = useState("todos");
  const [estado, setEstado] = useState("Activo");

  const rows = useMemo(
    () => (users ?? []).filter((u) => (rol === "todos" || (rol === "admin" ? isAdmin(u) : rol === "courier" ? isCourier(u) : !isAdmin(u) && !isCourier(u))) && (estado === "todos" || u.estado === estado)),
    [users, rol, estado]
  );
  const spent = (u) => u.montoTotalOrdenes ?? gasto.get(fullName(u)) ?? 0;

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
    {
      id: "telefono",
      header: "Teléfono",
      cell: (u) =>
        u.telefono ? (
          <span className="num">
            {u.telefono}{" "}
            <a
              href={waLink(u.telefono, u.nombres)}
              target="_blank"
              rel="noreferrer"
              aria-label={`Escribir por WhatsApp a ${fullName(u)}`}
              title="Escribir por WhatsApp"
              onClick={(e) => e.stopPropagation()}
            >
              <WhatsAppIcon fontSize="inherit" />
            </a>
          </span>
        ) : (
          <span className="num">—</span>
        ),
    },
    { id: "rol", header: "Rol", sort: roleLabel, cell: roleLabel },
    { id: "ordenes", header: "Órdenes", align: "end", sort: (u) => u.cantidadOrdenes ?? 0, cell: (u) => u.cantidadOrdenes ?? 0 },
    { id: "total", header: "Total comprado", align: "end", sort: spent, cell: (u) => money(spent(u)) },
    {
      id: "acceso",
      header: "Último acceso",
      sort: (u) => (u.ultimoAcceso ? new Date(u.ultimoAcceso).getTime() : 0),
      cell: (u) => <span className="muted">{fromNow(u.ultimoAcceso)}</span>,
    },
    { id: "estado", header: "Estado", sort: (u) => u.estado, cell: (u) => <UserStatus user={u} /> },
  ];

  return (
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
      toolbarEnd={onAdd && <button type="button" className="adm-btn adm-btn--primary" onClick={onAdd}>Agregar usuario</button>}
      onRowClick={onSelect}
      rowLabel={(u) => `Ver detalles de ${fullName(u)}`}
      filters={
        <>
          <FilterSelect label="Rol" value={rol} onChange={setRol} options={ROL_OPTIONS} />
          <FilterSelect label="Estado" value={estado} onChange={setEstado} options={ESTADO_OPTIONS} />
        </>
      }
    />
  );
}
