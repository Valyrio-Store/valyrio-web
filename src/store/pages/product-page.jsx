import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useProduct, useProducts } from "../hooks/use-catalog";
import { useDocumentTitle } from "../hooks/use-document-title";
import { useCart } from "../context/cart-context";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { EmptyState } from "../components/ui/empty-state";
import { Icon } from "../components/ui/icon";
import { Price } from "../components/ui/price";
import { QuantityStepper } from "../components/ui/quantity-stepper";
import { SizePicker } from "../components/ui/size-picker";
import { Skeleton } from "../components/ui/skeleton";
import { ProductGrid } from "../components/product/product-grid";
import { ProductGallery } from "../components/product/product-gallery";
import { EncargoOptions } from "../components/product/custom-order-options";
import { CATEGORY_LABELS, CATEGORY_META, formatPrice, variantLabel } from "../lib/format";
import { ENCARGO, unitPrice } from "../lib/custom-order";
import { applyTheme } from "../lib/theme";
import { BRAND, whatsappLink } from "../../config/app";
import styles from "./product-page.module.css";

export default function ProductPage() {
  const { id } = useParams();
  const { data: product, loading, error } = useProduct(id);
  const { data: all = [] } = useProducts();
  const { add } = useCart();
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [sizeError, setSizeError] = useState("");
  const [pers, setPers] = useState({ version: "aficion", nombre: "", numero: "" });

  useDocumentTitle(product?.name, product?.description);

  useEffect(() => {
    setSize(null);
    setQty(1);
    setSizeError("");
    setPers({ version: "aficion", nombre: "", numero: "" });
  }, [id]);

  // Si el producto tiene una sola variante disponible, la preseleccionamos.
  useEffect(() => {
    if (product?.tallas?.length === 1 && product.tallas[0].stock > 0) setSize(product.tallas[0].name);
  }, [product]);

  // Las camisetas por encargo se ven con el tema de Valyrio Store.
  useEffect(() => {
    if (product) applyTheme(product.porEncargo ? "store" : "plus");
    else if (error) applyTheme("plus");
  }, [product, error]);

  const images = useMemo(
    () => (product?.images?.length ? product.images : [product?.path, product?.hoverPath].filter(Boolean)),
    [product]
  );
  const selected = product?.tallas.find((t) => t.name === size);
  const soldOut = product?.estado === "Agotado";
  const encargo = Boolean(product?.porEncargo);
  const price = encargo ? unitPrice(product.price, pers) : product?.price;
  const related = useMemo(
    () => all.filter((p) => p.categoria === product?.categoria && String(p.id) !== String(id)).slice(0, 4),
    [all, product, id]
  );

  if (error) {
    return (
      <div className="container">
        <EmptyState icon="search" title="Producto no encontrado" action={<Button to="/tienda">Volver a la tienda</Button>}>
          Puede que se haya agotado o que el enlace esté mal escrito.
        </EmptyState>
      </div>
    );
  }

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

  return (
    <>
      <div className={`container ${styles.layout}`}>
        {/* Galería (carrusel automático si hay 2+ fotos) */}
        <div className={styles.media}>
          <ProductGallery images={images} name={product?.name ?? ""} loading={loading} />
        </div>

        {/* Info */}
        <section className={styles.info} aria-labelledby="product-title">
          <nav aria-label="Migas de pan" className={styles.crumbs}>
            <Link to="/tienda">Tienda</Link>
            {product && (
              <>
                <span aria-hidden="true">/</span>
                <Link to={`/tienda/${product.categoria}`}>{CATEGORY_LABELS[product.categoria]}</Link>
              </>
            )}
          </nav>

          {loading ? (
            <div className={styles.skInfo} aria-busy="true" aria-label="Cargando producto">
              <Skeleton height={44} width="75%" />
              <Skeleton height={24} width="28%" />
              <Skeleton height={14} />
              <Skeleton height={14} width="90%" />
              <Skeleton height={14} width="60%" />
              <div className={styles.skRow}>
                <Skeleton height={44} width={110} radius="var(--radius-pill)" />
                <Skeleton height={44} width={110} radius="var(--radius-pill)" />
              </div>
              <div className={styles.skRow}>
                <Skeleton height={52} width={130} radius="var(--radius-pill)" />
                <Skeleton height={52} radius="var(--radius-pill)" style={{ flex: 1 }} />
              </div>
              <Skeleton height={14} width="70%" />
              <Skeleton height={14} width="55%" />
            </div>
          ) : (
            <>
              <div className={styles.titleRow}>
                <h1 id="product-title">{product.name}</h1>
                {soldOut ? <Badge tone="dark">Agotado</Badge> : product.etiqueta && <Badge tone="accent">{product.etiqueta}</Badge>}
              </div>
              <Price value={price} className={styles.price} />
              <p className={styles.desc}>{product.description}</p>

              <form onSubmit={handleAdd} className={styles.form} noValidate>
                <SizePicker
                  legend={variantLabel(product.categoria)}
                  sizes={product.tallas}
                  value={size}
                  onChange={(s) => {
                    setSize(s);
                    setQty(1);
                    setSizeError("");
                  }}
                />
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

              <ul role="list" className={styles.perks}>
                <li>Envíos a toda Nicaragua, gratis desde {formatPrice(BRAND.freeShippingFrom)}</li>
                {encargo ? (
                  <li>Anticipo del {ENCARGO.anticipo * 100}% y el resto al recibir</li>
                ) : (
                  <li>Empaque de regalo con dedicatoria, sin costo</li>
                )}
                <li>
                  <a className="link-underline" href={whatsappLink(`¡Hola! Me interesa: ${product.name}`)} target="_blank" rel="noreferrer noopener">
                    Pregúntanos por WhatsApp
                  </a>
                </li>
              </ul>

              <div className={styles.accordion}>
                <details open>
                  <summary>Detalles <Icon name="chevronDown" size={18} /></summary>
                  <p>{CATEGORY_META[product.categoria]?.details}</p>
                </details>
                <details>
                  <summary>Guía de medidas <Icon name="chevronDown" size={18} /></summary>
                  <p>{CATEGORY_META[product.categoria]?.guide}</p>
                </details>
                <details id="envios">
                  <summary>Envíos y cambios <Icon name="chevronDown" size={18} /></summary>
                  {encargo ? (
                    <p>
                      Los encargos llegan en {ENCARGO.diasMin} a {ENCARGO.diasMax} días; te avisamos por WhatsApp para coordinar la entrega
                      o el retiro en {BRAND.store}. Al ser personalizadas, las camisetas con nombre y número no tienen cambio: revisa la guía
                      de tallas antes de pedir.
                    </p>
                  ) : (
                    <p>
                      Managua: entrega en 24 h o retiro en {BRAND.store}. Departamentos: 2–3 días hábiles. Cambios dentro de 7 días si el
                      producto está sin uso y en su empaque original.
                    </p>
                  )}
                </details>
              </div>
            </>
          )}
        </section>
      </div>

      {related.length > 0 && (
        <section className="section container" aria-labelledby="related-title">
          <div className="section-head">
            <h2 id="related-title">También te puede gustar</h2>
          </div>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
