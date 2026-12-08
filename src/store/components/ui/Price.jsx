import { formatPrice } from "../../lib/format";

export function Price({ value, className }) {
  return (
    <span className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {formatPrice(value)}
    </span>
  );
}
