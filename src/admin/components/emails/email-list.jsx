import { Panel } from "../ui";

const GROUPS = ["Cuenta", "Carrito", "Pedidos", "Seguridad"];

/** Lista de correos agrupados, más el acceso a la identidad de la tienda. */
export default function EmailList({ templates, selected, onSelect }) {
  return (
    <Panel flush title="Correos">
      <ul className="em-list" role="list">
        <li>
          <button type="button" className="em-item" aria-current={selected === "__brand"} onClick={() => onSelect("__brand")}>
            <span className="em-item__name">Logo y datos de la tienda</span>
            <span className="em-item__sub">Logo, nombre, lema y pie. Se usan en todos los correos.</span>
          </button>
        </li>
        {GROUPS.map((group) => {
          const items = (templates ?? []).filter((t) => t.group === group);
          if (!items.length) return null;
          return (
            <li key={group} aria-label={group}>
              <p className="em-group">{group}</p>
              <ul role="list" style={{ display: "grid", gap: "0.25rem", padding: 0, margin: 0, listStyle: "none" }}>
                {items.map((t) => (
                  <li key={t.key}>
                    <button type="button" className="em-item" aria-current={selected === t.key} onClick={() => onSelect(t.key)}>
                      <span className="em-item__name">
                        <span className="em-dot" data-off={t.enabled ? undefined : ""} title={t.enabled ? "Se envía" : "Desactivado"} />
                        {t.name}
                        {t.customized.length > 0 && <span className="em-badge">Editado</span>}
                      </span>
                      <span className="em-item__sub">{t.trigger}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
