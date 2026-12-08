import { useEffect, useState } from "react";
import { useCart } from "../../context/cart-context";
import { variantLabel } from "../../lib/format";
import { unitPrice } from "../../lib/custom-order";

const EMPTY_PERS = { version: "aficion", nombre: "", numero: "" };

/** Variante, cantidad, personalización (encargos) y agregar al carrito de la ficha de producto. */
export function useProductPurchase(id, product) {
  const { add } = useCart();
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [sizeError, setSizeError] = useState("");
  const [pers, setPers] = useState(EMPTY_PERS);

  useEffect(() => {
    setSize(null);
    setQty(1);
    setSizeError("");
    setPers({ ...EMPTY_PERS });
  }, [id]);

  // Si el producto tiene una sola variante disponible, la preseleccionamos.
  useEffect(() => {
    if (product?.tallas?.length === 1 && product.tallas[0].stock > 0) setSize(product.tallas[0].name);
  }, [product]);

  const encargo = Boolean(product?.porEncargo);
  const selected = product?.tallas.find((t) => t.name === size);
  const price = encargo ? unitPrice(product.price, pers) : product?.price;

  const chooseSize = (s) => {
    setSize(s);
    setQty(1);
    setSizeError("");
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!size) {
      setSizeError(`Elige ${variantLabel(product.categoria).toLowerCase()} para continuar.`);
      return;
    }
    setAdding(true);
    await add({ productId: product.id, size, quantity: qty, name: product.name, personalizacion: encargo ? pers : undefined });
    setAdding(false);
  };

  return { size, chooseSize, qty, setQty, pers, setPers, adding, sizeError, selected, encargo, price, handleAdd };
}
