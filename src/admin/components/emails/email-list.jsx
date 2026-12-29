import { Panel } from "../ui";

const GROUPS = ["Cuenta", "Carrito", "Pedidos", "Seguridad"];

/** Lista de correos agrupados, más el acceso a la identidad de la tienda. */
export default function EmailList({ templates, selected, onSelect }) {
  return (
    <Panel flush className="em-listpanel" aria-label="Lista de correos">
      <ul className="em-list" role="list">
        <li>
          <button type="button" className="em-item" aria-current={selected === "__brand"} title="Logo, nombre, lema y pie. Se usan en todos los correos." onClick={() => onSelect("__brand")}>
            <span className="em-item__name">Logo y datos de la tienda</span>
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
                    <button type="button" className="em-item" aria-current={selected === t.key} title={t.trigger} onClick={() => onSelect(t.key)}>
                      <span className="em-item__name">
                        <span className="em-dot" data-off={t.enabled ? undefined : ""} title={t.enabled ? "Se envía" : "Desactivado"} />
                        {t.name}
                        {t.customized.length > 0 && <span className="em-badge">Editado</span>}
                      </span>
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
