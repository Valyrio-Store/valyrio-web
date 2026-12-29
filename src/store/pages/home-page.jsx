import { useDocumentTitle } from "../hooks/use-document-title";
import { HeroSection } from "../components/home/hero-section";
import { Marquee } from "../components/home/marquee";
import { CollectionsIndex } from "../components/home/collections-index";
import { ProductShelf } from "../components/home/product-shelf";
import { GiftSection } from "../components/home/gift-section";
import { NewArrivalsRail } from "../components/home/new-arrivals-rail";
import { HowToBuy } from "../components/home/how-to-buy";
import { InstagramBanner } from "../components/home/instagram-banner";
import { Benefits } from "../components/home/benefits";
import { useHomeProducts } from "../components/home/use-home-products";
import { GIFT_PRODUCTS, HERO_PRODUCTS } from "../components/home/home-content";
import { ENCARGO } from "../lib/custom-order";
import { BRAND } from "../../config/app";

/** Portada de la tienda: cada sección vive en components/home. */
export default function HomePage() {
  useDocumentTitle(null, `${BRAND.name}: lentes, joyería de plata 925, relojes y perfumes en Managua, Nicaragua.`);
  const { loading, pick, featured, newest, categories, jerseys } = useHomeProducts();
  const [giftA, giftB] = pick(GIFT_PRODUCTS);

  return (
    <>
      <HeroSection products={pick(HERO_PRODUCTS)} />
      <Marquee />
      <CollectionsIndex categories={categories} loading={loading} />
      <ProductShelf id="featured-title" eyebrow="Selección de la casa" title="Los favoritos" link="/shop" linkLabel="Ver toda la tienda" products={featured} loading={loading} />
      {/* Los encargos aún no existen en la API real: sin camisetas, la sección no se muestra. */}
      {(loading || jerseys.length > 0) && (
      <ProductShelf
        id="jerseys-title"
        eyebrow="Por encargo"
        title="Camisetas de fútbol"
        intro={<>Con tu nombre y número. Llegan en {ENCARGO.diasMin}–{ENCARGO.diasMax} días.</>}
        link="/shop/camisetas"
        linkLabel="Ver camisetas"
        products={jerseys}
        loading={loading}
      />
      )}
      <GiftSection photoA={giftA} photoB={giftB} />
      <NewArrivalsRail products={newest} />
      <HowToBuy />
      <InstagramBanner />
      <Benefits />
    </>
  );
}
