import { personalizacionLabel } from "../../../store/lib/custom-order";

/** Camisetas del encargo con talla y personalización. */
export default function CustomOrderItems({ o }) {
  return o.ordenItem.map((it) => (
    <div key={it.orden_item_pk} style={{ marginBlockStart: 4 }}>
      <div>{it.producto.nombre}</div>
      <div className="adm-cell-sub">
        Talla {it.talla?.nombre}
        {personalizacionLabel(it.personalizacion) && ` · ${personalizacionLabel(it.personalizacion)}`}
      </div>
    </div>
  ));
}
