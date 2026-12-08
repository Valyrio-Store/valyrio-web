import { forwardRef } from "react";
import { Link } from "react-router-dom";
import styles from "./button.module.css";

/**
 * Botón polimórfico: <button>, <Link> (prop `to`) o <a> (prop `href`).
 * variants: primary | secondary | ghost | light | gold | outlineLight ; sizes: sm | md | lg
 */
export const Button = forwardRef(function Button(
  { variant = "primary", size = "md", full = false, loading = false, className = "", to, href, children, ...rest },
  ref
) {
  const cls = [styles.btn, styles[variant], styles[size], full && styles.full, className].filter(Boolean).join(" ");
  const content = (
    <>
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      <span className={styles.label}>{children}</span>
    </>
  );
  if (to) return <Link ref={ref} to={to} className={cls} {...rest}>{content}</Link>;
  if (href) return <a ref={ref} href={href} className={cls} {...rest}>{content}</a>;
  return (
    <button ref={ref} className={cls} aria-busy={loading || undefined} disabled={loading || rest.disabled} {...rest}>
      {content}
    </button>
  );
});
