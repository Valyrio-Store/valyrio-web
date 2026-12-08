import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../../../Api/user/authApi";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { Button } from "../../components/ui/Button";
import { Field } from "../../components/ui/Field";
import styles from "./Auth.module.css";

export default function ForgotPasswordPage() {
  useDocumentTitle("Recuperar contraseña");
  const [correo, setCorreo] = useState("");
  const [state, setState] = useState("idle");

  const submit = async (e) => {
    e.preventDefault();
    setState("loading");
    try {
      await forgotPassword(correo);
      setState("sent");
    } catch {
      setState("error");
    }
  };

  return (
    <div className={styles.card}>
      <div>
        <p className="eyebrow">Recuperar acceso</p>
        <h1>¿Olvidaste tu contraseña?</h1>
      </div>
      {state === "sent" ? (
        <p role="status" className={styles.demo}>
          Si existe una cuenta con <strong>{correo}</strong>, recibirás un enlace para crear una nueva contraseña.
        </p>
      ) : (
        <form onSubmit={submit}>
          <p className="text-muted">Te enviaremos un enlace para restablecerla.</p>
          <Field label="Correo electrónico" type="email" required autoComplete="email" value={correo}
            onChange={(e) => setCorreo(e.target.value)} error={state === "error" ? "No pudimos enviar el correo. Inténtalo de nuevo." : undefined} />
          <Button type="submit" variant="gold" size="lg" full className={styles.submit} loading={state === "loading"}>Enviar enlace</Button>
        </form>
      )}
      <p className={styles.alt}><Link to="/login">Volver a iniciar sesión</Link></p>
    </div>
  );
}
