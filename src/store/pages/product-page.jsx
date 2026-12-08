import { useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { useProduct, useProducts } from "../hooks/use-catalog";
import { useDocumentTitle } from "../hooks/use-document-title";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { EmptyState } from "../components/ui/empty-state";
import { Price } from "../components/ui/price";
import { ProductGallery } from "../components/product/product-gallery";
import { Breadcrumbs } from "../components/product-detail/breadcrumbs";
import { ProductInfoSkeleton } from "../components/product-detail/product-info-skeleton";
import { PurchaseForm } from "../components/product-detail/purchase-form";
import { ProductPerks } from "../components/product-detail/product-perks";
import { ProductAccordion } from "../components/product-detail/product-accordion";
import { RelatedProducts } from "../components/product-detail/related-products";
import { useProductPurchase } from "../components/product-detail/use-product-purchase";
import { applyTheme } from "../lib/theme";
import styles from "../components/product-detail/product-detail.module.css";

/** Ficha de producto: galería, compra, detalles y productos relacionados. */
export default function ProductPage() {
  const { id } = useParams();
  const { data: product, loading, error } = useProduct(id);
  const { data: all = [] } = useProducts();
  const purchase = useProductPurchase(id, product);

  useDocumentTitle(product?.name, product?.description);

  // Las camisetas por encargo se ven con el tema de Valyrio Store.
  useEffect(() => {
    if (product) applyTheme(product.porEncargo ? "store" : "plus");
    else if (error) applyTheme("plus");
  }, [product, error]);

  const images = useMemo(() => (product?.images?.length ? product.images : [product?.path, product?.hoverPath].filter(Boolean)), [product]);
  const related = useMemo(() => all.filter((p) => p.categoria === product?.categoria && String(p.id) !== String(id)).slice(0, 4), [all, product, id]);
  const soldOut = product?.estado === "Agotado";

  if (error) {
    return (
      <div className="container">
        <EmptyState icon="search" title="Producto no encontrado" action={<Button to="/shop">Volver a la tienda</Button>}>
          Puede que se haya agotado o que el enlace esté mal escrito.
        </EmptyState>
      </div>
    );
  }

  return (
    <>
      <div className={`container ${styles.layout}`}>
        {/* Galería (carrusel automático si hay 2+ fotos) */}
        <div className={styles.media}>
          <ProductGallery images={images} name={product?.name ?? ""} loading={loading} />
        </div>

        <section className={styles.info} aria-labelledby="product-title">
          <Breadcrumbs product={product} />

          {loading ? (
            <ProductInfoSkeleton />
          ) : (
            <>
              <div className={styles.titleRow}>
                <h1 id="product-title">{product.name}</h1>
                {soldOut ? <Badge tone="dark">Agotado</Badge> : product.etiqueta && <Badge tone="accent">{product.etiqueta}</Badge>}
              </div>
              <Price value={purchase.price} className={styles.price} />
              <p className={styles.desc}>{product.description}</p>

              <PurchaseForm product={product} soldOut={soldOut} purchase={purchase} />
              <ProductPerks product={product} encargo={purchase.encargo} />
              <ProductAccordion product={product} encargo={purchase.encargo} />
            </>
          )}
        </section>
      </div>

      <RelatedProducts products={related} />
    </>
  );
}
