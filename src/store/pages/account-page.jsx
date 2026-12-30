import { useContext, useEffect, useId, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../auth/auth-context";
import { getProfile } from "../../api/profile";
import { getUserOrders } from "../../api/orders";
import { useAsync } from "../hooks/use-async";
import { useDocumentTitle } from "../hooks/use-document-title";
import { AccountHeader } from "../components/account/account-header";
import { AccountTabs } from "../components/account/account-tabs";
import { OrdersList } from "../components/account/orders-list";
import { ProfileForm } from "../components/account/profile-form";
import { Addresses } from "../components/account/addresses";
import styles from "../components/account/account.module.css";

const TABS = [
  { id: "pedidos", label: "Pedidos", icon: "package" },
  { id: "datos", label: "Mis datos", icon: "user" },
  { id: "direcciones", label: "Direcciones", icon: "pin" },
];

/** Mi cuenta: pedidos con seguimiento, datos personales y direcciones. */
export default function AccountPage() {
  useDocumentTitle("Mi cuenta");
  const navigate = useNavigate();
  const { logoutUser, rol } = useContext(AuthContext);
  const [tab, setTab] = useState("pedidos");
  const baseId = useId();
  const profile = useAsync(getProfile, []);
  const orders = useAsync(getUserOrders, []);

  const p = profile.data;
  const list = useMemo(() => orders.data?.ordenes ?? [], [orders.data]);

  // Sesión vencida o inválida (p. ej. cambió el JWT_SECRET del API): volver a iniciar sesión.
  const sessionExpired = profile.error?.status === 401;
  useEffect(() => {
    if (!sessionExpired) return;
    logoutUser();
    navigate("/login");
  }, [sessionExpired, logoutUser, navigate]);

  const logout = () => {
    logoutUser();
    navigate("/");
  };

  return (
    <div className={`container ${styles.page}`}>
      <AccountHeader profile={p} error={profile.error} onRetry={profile.reload} onLogout={logout} onPhotoChanged={profile.reload} isAdmin={Number(rol) === 1} isCourier={Number(rol) === 3} />

      <div className={styles.layout}>
        <AccountTabs tabs={TABS} active={tab} onChange={setTab} baseId={baseId} badges={{ pedidos: orders.loading ? null : list.length }} />

        <section role="tabpanel" id={`${baseId}-panel-${tab}`} aria-labelledby={`${baseId}-tab-${tab}`} className={styles.panel} tabIndex={-1}>
          {tab === "pedidos" && <OrdersList loading={orders.loading} error={orders.error} onRetry={orders.reload} list={list} />}
          {tab === "datos" && <ProfileForm profile={p} onSaved={profile.reload} />}
          {tab === "direcciones" && <Addresses profile={p} onEdit={() => setTab("datos")} />}
        </section>
      </div>
    </div>
  );
}
