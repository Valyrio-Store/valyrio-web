import { useMemo } from "react";
import { Drawer } from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { Avatar, Stat } from "../ui";
import { CountMoney } from "../count-up";
import { amountOf, fromNow } from "../../lib/format";
import { isPaid } from "../../lib/orders";
import UserOrdersList from "./user-orders-list";
import UserStatus from "./user-status";
import RoleSection from "./role-section";
import { avatarSrc, fullName, isActive, roleLabel, waLink } from "./user-utils";

const labelStyle = { fontSize: "0.75rem" };

/** Panel lateral con el detalle de un cliente: contacto, compras y órdenes. */
export default function UserDrawer({ user, orders, currentUserId, onClose, onToggle, onChangeRole }) {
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
                  <span className="muted">{roleLabel(user)}</span>
                  <UserStatus user={user} />
                </div>
              </div>
            </div>

            <div className="adm-row" style={{ gap: "0.5rem", marginBlock: "1rem" }}>
              <a className="adm-btn adm-btn--sm" href={`mailto:${user.correo}`}>
                Escribir correo
              </a>
              {user.telefono && (
                <a className="adm-btn adm-btn--sm" href={waLink(user.telefono, user.nombres)} target="_blank" rel="noreferrer">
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
              <dt className="faint" style={labelStyle}>
                Teléfono
              </dt>
              <dd style={{ margin: "0 0 0.5rem" }}>{user.telefono || "—"}</dd>
              <dt className="faint" style={labelStyle}>
                Dirección
              </dt>
              <dd style={{ margin: 0 }}>{user.direccion || "—"}</dd>
            </dl>

            {onChangeRole && <RoleSection key={`${user.usuario_fk}-${user.roleId}`} user={user} isSelf={String(user.usuario_fk) === String(currentUserId)} onContinue={onChangeRole} />}

            <h3 style={{ fontSize: "0.875rem", fontWeight: 600, margin: "1rem 0 0.5rem" }}>Órdenes ({propias.length})</h3>
            <UserOrdersList orders={propias} />
          </div>
          <div style={{ padding: "0.75rem 1rem", borderBlockStart: "1px solid var(--a-border)" }}>
            <button type="button" className={`adm-btn ${isActive(user) ? "adm-btn--danger" : ""}`} style={{ inlineSize: "100%" }} onClick={() => onToggle(user)}>
              {isActive(user) ? "Desactivar cuenta" : "Reactivar cuenta"}
            </button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
