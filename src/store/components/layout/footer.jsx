import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { BRAND } from "../../../config/app";
import { Icon } from "../ui/icon";
import { Logo } from "./logo";
import styles from "./footer.module.css";

const COLUMNS = [
  {
    title: "Tienda",
    links: [
      { to: "/shop", label: "Todo" },
      { to: "/shop/lentes", label: "Lentes" },
      { to: "/shop/joyeria", label: "Joyería" },
      { to: "/shop/relojes", label: "Relojes" },
      { to: "/shop/perfumes", label: "Perfumes" },
      { to: "/shop?sort=newest", label: "Novedades" },
    ],
  },
  {
    title: "Ayuda",
    links: [
      { to: "/account", label: "Mi cuenta" },
      { to: "/cart", label: "Carrito" },
      { to: "/about#shipping", label: "Envíos y cambios" },
      { to: "/about#payments", label: "Métodos de pago" },
      { to: "/about#how-to-buy", label: "¿Cómo comprar?" },
      { href: "/customer-manual.pdf", label: "Manual de compra" },
    ],
  },
  {
    title: "Marca",
    links: [
      { to: "/about", label: "Nosotros" },
      { to: "/admin", label: "Portal admin" },
    ],
  },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const subscribe = (e) => {
    e.preventDefault();
    toast.success("¡Listo! Te avisaremos de los nuevos ingresos.");
    setEmail("");
  };

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.top}`}>
        <div className={styles.newsletter}>
          <h2>Sé el primero en ver los nuevos ingresos.</h2>
          <form onSubmit={subscribe} className={styles.form}>
            <label htmlFor="newsletter" className="visually-hidden">Correo electrónico</label>
            <input
              id="newsletter"
              type="email"
              required
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            <button type="submit" aria-label="Suscribirme">
              <Icon name="arrowRight" />
            </button>
          </form>
          <p className={styles.small}>Sin spam. Solo novedades y promociones exclusivas.</p>
        </div>
        <nav className={styles.cols} aria-label="Pie de página">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3>{col.title}</h3>
              <ul role="list">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.to ? <Link to={l.to}>{l.label}</Link> : <a href={l.href} download>{l.label}</a>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className={`container ${styles.bottom}`}>
        <Logo className={styles.logo} />
        <p className={styles.small}>© {new Date().getFullYear()} {BRAND.name} · {BRAND.store} · {BRAND.city}</p>
        <ul role="list" className={styles.social}>
          {Object.entries(BRAND.social).map(([net, href]) => (
            <li key={net}>
              <a href={href} target="_blank" rel="noreferrer noopener" aria-label={`${BRAND.name} en ${net}`}>
                <Icon name={net} size={20} />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p aria-hidden="true" className={styles.giant}>Valyrio</p>
    </footer>
  );
}
