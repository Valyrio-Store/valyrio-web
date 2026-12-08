import { useMemo } from "react";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import { CATEGORY_META, variantLabel } from "../../../store/lib/format";
import { Status } from "../ui";
import { money } from "../../lib/format";
import { urlOf } from "./product-form";

/** Vista previa en vivo de la tarjeta de la tienda + resumen de stock. */
export default function ProductPreview({ f, status }) {
  const main = useMemo(() => urlOf(f.main), [f.main]);
  const second = useMemo(() => urlOf(f.second), [f.second]);
  const meta = CATEGORY_META[f.categoria];
  return (
    <div className="pd-preview">
      <div className="pd-preview__label">Vista previa en la tienda</div>
      <div className="pd-card">
        <div className="pd-card__media" data-has-second={second ? "" : undefined}>
          {main ? <img src={main} alt="" /> : <ImageOutlinedIcon className="pd-card__ph" />}
          {second && <img src={second} alt="" className="pd-card__second" />}
          <span className="pd-card__badge">Nuevo</span>
        </div>
        <div className="pd-card__body">
          <span className="pd-card__cat">{meta?.label ?? "Sin categoría"}</span>
          <b className="pd-card__name">{f.name.trim() || "Nombre del producto"}</b>
          <span className="pd-card__price num">{Number(f.price) > 0 ? money(f.price) : "C$ —"}</span>
        </div>
      </div>
      {second && <p className="pd-hint" style={{ textAlign: "center" }}>Pasa el mouse sobre la foto para ver la segunda imagen.</p>}

      <dl className="pd-summary">
        <div>
          <dt>Estado</dt>
          <dd>
            <Status tone={status.tone}>{status.label}</Status>
          </dd>
        </div>
        <div>
          <dt>Unidades</dt>
          <dd className="num">{status.total}</dd>
        </div>
        <div>
          <dt>{variantLabel(f.categoria)}s</dt>
          <dd>{f.variants.length ? f.variants.map((v) => v.name || "—").join(", ") : "—"}</dd>
        </div>
        <div>
          <dt>Valor en inventario</dt>
          <dd className="num">{money(status.total * (Number(f.price) || 0))}</dd>
        </div>
      </dl>
    </div>
  );
}
