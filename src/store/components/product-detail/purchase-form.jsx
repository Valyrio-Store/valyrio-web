import { Button } from "../ui/button";
import { QuantityStepper } from "../ui/quantity-stepper";
import { SizePicker } from "../ui/size-picker";
import { EncargoOptions } from "../product/custom-order-options";
import { variantLabel } from "../../lib/format";
import styles from "./product-detail.module.css";

/** Elegir variante, personalización (encargos) y cantidad, y agregar al carrito. */
export function PurchaseForm({ product, soldOut, purchase }) {
  const { size, chooseSize, qty, setQty, pers, setPers, adding, sizeError, selected, encargo, handleAdd } = purchase;
  return (
    <form onSubmit={handleAdd} className={styles.form} noValidate>
      <SizePicker legend={variantLabel(product.categoria)} sizes={product.tallas} value={size} onChange={chooseSize} />
      {sizeError && <p role="alert" className={styles.error}>{sizeError}</p>}
      {encargo && <EncargoOptions versiones={product.versiones ?? undefined} value={pers} onChange={setPers} />}
      {!encargo && selected && selected.stock <= 3 && (
        <p className={styles.low}>
          <span aria-hidden="true" /> ¡Solo quedan {selected.stock} disponibles!
        </p>
      )}
      <div className={styles.buy}>
        <QuantityStepper value={qty} max={selected?.stock || 10} onChange={setQty} disabled={soldOut} />
        <Button type="submit" size="lg" full loading={adding} disabled={soldOut}>
          {soldOut ? "Agotado" : encargo ? "Encargar" : "Agregar al carrito"}
        </Button>
      </div>
    </form>
  );
}
