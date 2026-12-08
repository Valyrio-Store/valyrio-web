import { useContext, useEffect, useId, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../../Auth/user/context/AuthContext";
import { getProfile, updateUserData } from "../../Api/user/profile";
import { getAllOrdenes } from "../../Api/user/ordenes";
import { useAsync } from "../hooks/useAsync";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useCart } from "../context/CartContext";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Field } from "../components/ui/Field";
import { Price } from "../components/ui/Price";
import { Skeleton } from "../components/ui/Skeleton";
import { formatDate, formatPrice } from "../lib/format";
import { formatWindow, personalizacionLabel } from "../lib/encargo";
import { BRAND, whatsappLink } from "../../config/app";
import styles from "./AccountPage.module.css";

const TABS = [
  { id: "pedidos", label: "Pedidos" },
  { id: "datos", label: "Mis datos" },
  { id: "direcciones", label: "Direcciones" },
];

const STEPS = ["Confirmado", "Preparando", "En camino", "Entregado"];
const STEPS_ENCARGO = ["Confirmado", "En producción", "Listo para entregar", "Entregado"];

/**
 * La API solo guarda el estado del pago; la etapa del envío se deriva de la fecha
 * (mock) hasta que el backend tenga seguimiento real.
 */
function orderStage(o) {
  if (o.tipo === "encargo" && o.estado !== "FAILED") return encargoStage(o);
  if (o.estado === "FAILED") return { step: -1, label: "Cancelado", tone: "danger", note: "El pago no se completó. No se hizo ningún cargo." };
  if (o.estado === "Pendiente") return { step: 0, label: "Pago en revisión", tone: "warn", note: "Estamos confirmando tu pago. Te avisamos por WhatsApp." };
  const days = (Date.now() - new Date(o.createdAt).getTime()) / 864e5;
  if (days < 1.5) return { step: 1, label: "Preparando", tone: "accent", note: "Estamos empacando tu pedido con su estuche." };
  if (days < 4) return { step: 2, label: "En camino", tone: "accent", note: "Tu pedido va en camino. Llega en las próximas 24 h." };
  return { step: 3, label: "Entregado", tone: "success", note: `Entregado el ${formatDate(new Date(new Date(o.createdAt).getTime() + 2 * 864e5))}.` };
}

/** Encargos de camisetas: la etapa la marca la tienda (confirmado → producción → listo → entregado). */
function encargoStage(o) {
  const llega = formatWindow([new Date(o.entregaDesde), new Date(o.entregaHasta)]);
  const saldo = o.saldo > 0 ? ` Saldo al recibir: ${formatPrice(o.saldo)}.` : "";
  switch (o.etapa) {
    case "entregado":
      return { step: 3, steps: STEPS_ENCARGO, label: "Entregado", tone: "success", note: "Tu encargo ya está contigo. ¡Que la disfrutes!" };
    case "listo":
      return { step: 2, steps: STEPS_ENCARGO, label: "Listo para entregar", tone: "accent", note: `Tu camiseta ya llegó. Te escribimos por WhatsApp para coordinar la entrega.${saldo}` };
    case "produccion":
      return { step: 1, steps: STEPS_ENCARGO, label: "En producción", tone: "accent", note: `Estamos preparando tu encargo. Llega ${llega}.${saldo}` };
    default:
      return { step: 0, steps: STEPS_ENCARGO, label: "Encargo confirmado", tone: "accent", note: `Recibimos tu pago y enviamos el pedido a producción. Llega ${llega}.${saldo}` };
  }
}

export default function AccountPage() {
  useDocumentTitle("Mi cuenta");
  const navigate = useNavigate();
  const { logoutUser } = useContext(AuthContext);
  const [tab, setTab] = useState("pedidos");
  const baseId = useId();
  const profile = useAsync(getProfile, []);
  const orders = useAsync(getAllOrdenes, []);

  const onKeyDown = (e) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const dir = ["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = TABS[(i + dir + TABS.length) % TABS.length];
    setTab(next.id);
    document.getElementById(`${baseId}-tab-${next.id}`)?.focus();
  };

  const p = profile.data;
  const list = useMemo(() => orders.data?.ordenes ?? [], [orders.data]);

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.head}>
        <p className="eyebrow">Mi cuenta</p>
        {p ? (
          <>
            <h1>Hola, {p.persona.nombres.split(" ")[0]}</h1>
            <p className={styles.mail}>
              {p.correo}
              <span aria-hidden="true"> · </span>
              <button
                type="button"
                className={styles.textBtn}
                onClick={() => {
                  logoutUser();
                  navigate("/");
                }}
              >
                Cerrar sesión
              </button>
            </p>
          </>
        ) : (
          <div className={styles.headSk} aria-busy="true" aria-label="Cargando tu cuenta">
            <Skeleton width={260} height={48} />
            <Skeleton width={200} height={14} />
          </div>
        )}
      </header>

      <div className={styles.layout}>
        <div role="tablist" aria-label="Secciones de la cuenta" aria-orientation="vertical" className={styles.tabs} onKeyDown={onKeyDown}>
          {TABS.map((t) => (
            <button
              key={t.id}
              id={`${baseId}-tab-${t.id}`}
              role="tab"
              aria-selected={tab === t.id}
              aria-controls={`${baseId}-panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
            >
              {t.label}
              {t.id === "pedidos" && !orders.loading && <span className={styles.n}>{list.length}</span>}
            </button>
          ))}
        </div>

        <section
          role="tabpanel"
          id={`${baseId}-panel-${tab}`}
          aria-labelledby={`${baseId}-tab-${tab}`}
          className={styles.panel}
          tabIndex={-1}
        >
          {tab === "pedidos" && <Orders loading={orders.loading} list={list} />}
          {tab === "datos" && <ProfileForm profile={p} onSaved={profile.reload} />}
          {tab === "direcciones" && <Addresses profile={p} onEdit={() => setTab("datos")} />}
        </section>
      </div>
    </div>
  );
}

/* ---------------------------- Pedidos ---------------------------- */

function OrdersSkeleton() {
  return (
    <ul role="list" className={styles.orders} aria-busy="true" aria-label="Cargando pedidos">
      {[0, 1, 2].map((i) => (
        <li key={i} className={styles.order}>
          <div className={styles.orderHead}>
            <Skeleton width={180} height={14} />
            <Skeleton width={70} height={14} />
          </div>
          <Skeleton width={140} height={20} />
          <Skeleton height={2} />
          <div className={styles.items}>
            <Skeleton width={56} height={70} radius="2px" />
            <Skeleton width={56} height={70} radius="2px" />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Orders({ loading, list }) {
  const { add } = useCart();
  const [busy, setBusy] = useState(null);
  if (loading) return <OrdersSkeleton />;
  if (list.length === 0) {
    return <EmptyState icon="package" title="Aún no tienes pedidos" action={<Button to="/tienda">Ir a la tienda</Button>} />;
  }

  const buyAgain = async (o) => {
    setBusy(o.orden_pk);
    let ok = 0;
    for (const it of o.ordenItem) {
      if (await add({ productId: it.producto_fk, size: it.talla?.nombre, quantity: it.cantidad, name: it.producto.nombre, quiet: true, personalizacion: it.personalizacion })) ok++;
    }
    setBusy(null);
    if (ok === o.ordenItem.length) toast.success("Agregamos tu pedido al carrito");
    else if (ok > 0) toast.info("Agregamos lo que aún está disponible");
    else toast.error("Estos productos ya no tienen existencias");
  };

  return (
    <ul role="list" className={styles.orders}>
      {list.map((o) => {
        const stage = orderStage(o);
        const steps = stage.steps ?? STEPS;
        const units = o.ordenItem.reduce((s, i) => s + i.cantidad, 0);
        return (
          <li key={o.orden_pk} className={styles.order}>
            <div className={styles.orderHead}>
              <p className={styles.meta}>
                <span>{formatDate(o.createdAt)}</span>
                <span>Pedido {o.orderId.slice(0, 8)}</span>
                <span>{units} {units === 1 ? "artículo" : "artículos"}</span>
                {o.tipo === "encargo" && <span>Por encargo</span>}
              </p>
              <Price value={o.total} className={styles.total} />
            </div>

            <div className={styles.status}>
              <h3 className={`${styles.stage} ${styles[stage.tone]}`}>{stage.label}</h3>
              <p>{stage.note}</p>
            </div>

            {stage.step >= 0 && (
              <ol className={styles.track} aria-label={`Seguimiento: paso ${stage.step + 1} de ${steps.length}, ${steps[stage.step]}`}>
                {steps.map((s, i) => (
                  <li key={s} className={i <= stage.step ? styles.reached : undefined} aria-current={i === stage.step ? "step" : undefined}>
                    {s}
                  </li>
                ))}
              </ol>
            )}

            <ul role="list" className={styles.items} aria-label="Productos del pedido">
              {o.ordenItem.map((it) => (
                <li key={it.orden_item_pk}>
                  <Link to={`/producto/${it.producto_fk}`} className={styles.item}>
                    <img src={it.producto.path} alt="" width="56" height="70" loading="lazy" decoding="async" />
                    <span>
                      {it.producto.nombre}
                      <small>
                        {[it.talla?.nombre, personalizacionLabel(it.personalizacion)].filter(Boolean).join(" · ")} · {it.cantidad} ×{" "}
                        <Price value={it.precio_unitario_usd} />
                      </small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className={styles.actions}>
              {stage.step === 3 || stage.step === -1 ? (
                <button type="button" className={styles.textBtn} onClick={() => buyAgain(o)} disabled={busy === o.orden_pk}>
                  {busy === o.orden_pk ? "Agregando…" : "Volver a comprar"}
                </button>
              ) : (
                <a className={styles.textBtn} href={whatsappLink(`¡Hola! Quiero saber de mi pedido ${o.orderId.slice(0, 8)}`)} target="_blank" rel="noreferrer noopener">
                  Preguntar por WhatsApp
                </a>
              )}
              {o.factura && <span className={styles.muted}>Factura F-{1000 + o.factura.factura_pk}</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------------------------- Datos ---------------------------- */

function ProfileForm({ profile, onSaved }) {
  const [values, setValues] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile)
      setValues({
        nombres: profile.persona.nombres,
        apellidos: profile.persona.apellidos,
        correo: profile.correo,
        telefono: profile.telefono ?? "",
        direccion: profile.persona.direccion ?? "",
      });
  }, [profile]);

  if (!values) {
    return (
      <div className={styles.form} aria-busy="true">
        <div className={styles.grid2}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} height={68} radius="var(--radius)" />
          ))}
        </div>
        <Skeleton height={68} radius="var(--radius)" />
      </div>
    );
  }
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserData(values);
      toast.success("Datos actualizados");
      onSaved();
    } catch {
      toast.error("No se pudieron guardar los cambios");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className={styles.form}>
      <div className={styles.grid2}>
        <Field label="Nombres" value={values.nombres} onChange={set("nombres")} autoComplete="given-name" required />
        <Field label="Apellidos" value={values.apellidos} onChange={set("apellidos")} autoComplete="family-name" required />
        <Field label="Correo" type="email" value={values.correo} onChange={set("correo")} autoComplete="email" required />
        <Field label="Teléfono" type="tel" value={values.telefono} onChange={set("telefono")} autoComplete="tel" />
      </div>
      <Field label="Dirección de entrega" value={values.direccion} onChange={set("direccion")} autoComplete="street-address" />
      <div>
        <Button type="submit" loading={saving}>Guardar cambios</Button>
      </div>
    </form>
  );
}

/* ---------------------------- Direcciones ---------------------------- */

function Addresses({ profile, onEdit }) {
  if (!profile) return <Skeleton height={140} radius="var(--radius-lg)" />;
  return (
    <ul role="list" className={styles.addresses}>
      <li className={styles.address}>
        <div>
          <h3>Casa <span className={styles.addrTag}>Predeterminada</span></h3>
          <p>
            {profile.persona.nombres} {profile.persona.apellidos}
            <br />
            {profile.persona.direccion || "Sin dirección registrada"}
            <br />
            {profile.telefono}
          </p>
        </div>
        <button type="button" className={styles.textBtn} onClick={onEdit}>
          Editar
        </button>
      </li>
      <li className={styles.address}>
        <div>
          <h3>Retiro en tienda</h3>
          <p>
            {BRAND.store}
            <br />
            {BRAND.city}
            <br />
            Lunes a sábado, 10:00 a. m. – 7:00 p. m.
          </p>
        </div>
      </li>
    </ul>
  );
}
