import { useEffect, useMemo, useRef, useState } from "react";
import { useContext } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AuthContext } from "../../../auth/auth-context";
import { staffLink } from "../../../auth/staff-link";
import { useCart } from "../../context/cart-context";
import { useProducts } from "../../hooks/use-catalog";
import { Icon } from "../ui/icon";
import { Logo } from "./logo";
import { ColorModeToggle } from "../ui/color-mode-toggle";
import { MobileMenu } from "./mobile-menu";
import { SearchDialog } from "./search-dialog";
import { COLLECTION_LINKS, NAV_LINKS } from "./nav";
import { BRAND } from "../../../config/app";
import styles from "./header.module.css";

export function Header() {
  const { pathname } = useLocation();
  const { count, open } = useCart();
  const { isAuthenticated, rol } = useContext(AuthContext);
  const staff = isAuthenticated ? staffLink(rol) : null;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const overHero = pathname === "/" && !scrolled;
  const headerRef = useRef(null);
  const collectionsRef = useRef(null);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const inCollection = COLLECTION_LINKS.some((c) => pathname === c.to);
  // Portada de cada colección: una foto real de producto (destacado primero)
  const { data: products = [] } = useProducts();
  const covers = useMemo(() => {
    const out = {};
    for (const p of [...products].sort((a, b) => Number(b.destacado) - Number(a.destacado))) {
      out[`/shop/${p.categoria}`] ??= p.path;
    }
    return out;
  }, [products]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Cierra menús al navegar
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    if (collectionsRef.current?.matches?.(":popover-open")) collectionsRef.current.hidePopover();
  }, [pathname]);

  // El panel de colecciones es un popover (top layer): lo colocamos justo debajo del header.
  useEffect(() => {
    const panel = collectionsRef.current;
    if (!panel) return;
    const onBeforeToggle = (e) => {
      if (e.newState === "open") {
        panel.style.setProperty("--menu-top", `${headerRef.current?.getBoundingClientRect().bottom ?? 0}px`);
      }
    };
    const onToggle = (e) => setCollectionsOpen(e.newState === "open");
    panel.addEventListener("beforetoggle", onBeforeToggle);
    panel.addEventListener("toggle", onToggle);
    return () => {
      panel.removeEventListener("beforetoggle", onBeforeToggle);
      panel.removeEventListener("toggle", onToggle);
    };
  }, []);

  return (
    <>
      <div className={styles.announce}>
        <p>
          Entregas en Managua y alrededores · Visítanos en {BRAND.store}
        </p>
      </div>
      <header ref={headerRef} className={`${styles.header} ${overHero ? styles.overlay : ""} ${scrolled ? styles.scrolled : ""}`}>
        <div className={`container ${styles.inner}`}>
          <button className={`${styles.iconBtn} ${styles.menuBtn}`} onClick={() => setMenuOpen(true)} aria-label="Abrir menú">
            <Icon name="menu" />
          </button>

          <Logo className={styles.logo} animated />

          <nav aria-label="Principal" className={styles.nav}>
            <ul role="list">
              {NAV_LINKS.slice(0, 2).map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} end={l.end} className={({ isActive }) => (isActive ? styles.active : undefined)}>
                    {l.label}
                  </NavLink>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  popovertarget="menu-colecciones"
                  className={`${styles.navBtn} ${inCollection || collectionsOpen ? styles.active : ""}`}
                >
                  Colecciones <Icon name="chevronDown" size={14} className={collectionsOpen ? styles.flip : undefined} />
                </button>
              </li>
              {NAV_LINKS.slice(2).map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} end={l.end} className={({ isActive }) => (isActive ? styles.active : undefined)}>
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.actions}>
            {staff && (
              <NavLink to={staff.to} className={`${styles.staffLink} ${styles.hideSm}`}>
                {staff.label}
              </NavLink>
            )}
            <ColorModeToggle className={`${styles.iconBtn} ${styles.hideSm}`} />
            <button className={styles.iconBtn} onClick={() => setSearchOpen(true)} aria-label="Buscar productos">
              <Icon name="search" />
            </button>
            <NavLink to="/account" className={`${styles.iconBtn} ${styles.hideSm}`} aria-label="Mi cuenta">
              <Icon name="user" />
            </NavLink>
            <button
              className={styles.iconBtn}
              onClick={open}
              aria-label={`Abrir carrito, ${count} ${count === 1 ? "artículo" : "artículos"}`}
            >
              <Icon name="bag" />
              {count > 0 && (
                <span key={count} className={styles.count} aria-hidden="true">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>
      <div id="menu-colecciones" popover="auto" ref={collectionsRef} className={styles.mega} aria-label="Colecciones">
        <div className={`container ${styles.megaInner}`}>
          <ul role="list" className={styles.megaList}>
            {COLLECTION_LINKS.map((c) => (
              <li key={c.to}>
                <NavLink to={c.to} className={styles.megaLink}>
                  <span className={styles.megaImg}>
                    {covers[c.to] && <img src={covers[c.to]} alt="" width="200" height="250" loading="lazy" decoding="async" />}
                  </span>
                  <span className={styles.megaName}>{c.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
          <NavLink to="/shop" end className={styles.megaAll}>
            Ver toda la tienda <Icon name="arrowRight" size={16} />
          </NavLink>
        </div>
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
