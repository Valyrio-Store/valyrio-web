import { useContext, useId, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../auth/auth-context";
import { getProfile } from "../../api/profile";
import { getAllOrdenes } from "../../api/orders";
import { useAsync } from "../hooks/use-async";
import { useDocumentTitle } from "../hooks/use-document-title";
import { AccountHeader } from "../components/account/account-header";
import { AccountTabs } from "../components/account/account-tabs";
import { OrdersList } from "../components/account/orders-list";
import { ProfileForm } from "../components/account/profile-form";
import { Addresses } from "../components/account/addresses";
import styles from "../components/account/account.module.css";

const TABS = [
  { id: "pedidos", label: "Pedidos" },
  { id: "datos", label: "Mis datos" },
  { id: "direcciones", label: "Direcciones" },
];

/** Mi cuenta: pedidos con seguimiento, datos personales y direcciones. */
export default function AccountPage() {
  useDocumentTitle("Mi cuenta");
  const navigate = useNavigate();
  const { logoutUser } = useContext(AuthContext);
  const [tab, setTab] = useState("pedidos");
  const baseId = useId();
  const profile = useAsync(getProfile, []);
  const orders = useAsync(getAllOrdenes, []);

  const p = profile.data;
  const list = useMemo(() => orders.data?.ordenes ?? [], [orders.data]);

  const logout = () => {
    logoutUser();
    navigate("/");
  };

  return (
    <div className={`container ${styles.page}`}>
      <AccountHeader profile={p} onLogout={logout} />

      <div className={styles.layout}>
        <AccountTabs tabs={TABS} active={tab} onChange={setTab} baseId={baseId} badges={{ pedidos: orders.loading ? null : list.length }} />

        <section role="tabpanel" id={`${baseId}-panel-${tab}`} aria-labelledby={`${baseId}-tab-${tab}`} className={styles.panel} tabIndex={-1}>
          {tab === "pedidos" && <OrdersList loading={orders.loading} list={list} />}
          {tab === "datos" && <ProfileForm profile={p} onSaved={profile.reload} />}
          {tab === "direcciones" && <Addresses profile={p} onEdit={() => setTab("datos")} />}
        </section>
      </div>
    </div>
  );
}
