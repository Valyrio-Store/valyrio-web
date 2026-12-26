import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../../../auth/auth-context";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { login, loginWithGoogle } from "../../../api/auth";
import { PASSWORD_RESET_ENABLED, USE_MOCK } from "../../../config/app";
import { homeFor } from "../../../auth/home-for";
import { useDocumentTitle } from "../../hooks/use-document-title";
import { Button } from "../../components/ui/button";
import { Field } from "../../components/ui/field";
import { PasswordField } from "./password-field";
import styles from "./auth.module.css";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function LoginPage() {
  useDocumentTitle("Iniciar sesión");
  const navigate = useNavigate();
  const { loginUser } = useContext(AuthContext);
  const [values, setValues] = useState({ correo: "", contrasena: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er));
  };

  const finish = (data) => {
    loginUser(data.token, data.userId, data.rol);
    toast.success("¡Bienvenido de vuelta!");
    navigate(homeFor(data.rol));
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!/^\S+@\S+\.\S+$/.test(values.correo)) errs.correo = "Escribe un correo válido.";
    if (!values.contrasena) errs.contrasena = "Escribe tu contraseña.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      finish(await login(values.correo, values.contrasena));
    } catch (error) {
      setErrors({ contrasena: error.status === 401 || !error.status ? "Correo o contraseña incorrectos." : error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.card}>
      <div>
        <p className="eyebrow">Bienvenido</p>
        <h1>Inicia sesión</h1>
      </div>
      {USE_MOCK && (
        <p className={styles.demo}>
          <strong>Modo demo:</strong> cualquier contraseña funciona. Usa un correo con “admin” para entrar al portal de administración.
        </p>
      )}
      <form onSubmit={submit} noValidate>
        <Field label="Correo electrónico" type="email" autoComplete="email" value={values.correo} error={errors.correo}
          onChange={set("correo")} />
        <PasswordField label="Contraseña" autoComplete="current-password" value={values.contrasena} error={errors.contrasena}
          onChange={set("contrasena")} />
        {PASSWORD_RESET_ENABLED && (
          <div className={styles.row}>
            <span />
            <Link to="/forgot-password">¿Olvidaste tu contraseña?</Link>
          </div>
        )}
        <Button type="submit" variant="gold" size="lg" full className={styles.submit} loading={loading}>Entrar</Button>
      </form>
      {(USE_MOCK || GOOGLE_CLIENT_ID) && <p className={styles.divider}>o</p>}
      {USE_MOCK ? (
        <Button variant="secondary" size="lg" full className={styles.google} onClick={async () => finish(await loginWithGoogle())}>
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
        Continuar con Google
        </Button>
      ) : (
        GOOGLE_CLIENT_ID && (
          <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
            <GoogleLogin
              width="360"
              text="continue_with"
              onSuccess={async ({ credential }) => {
                try {
                  finish(await loginWithGoogle(credential));
                } catch (error) {
                  toast.error(error.message || "No se pudo iniciar sesión con Google");
                }
              }}
              onError={() => toast.error("No se pudo iniciar sesión con Google")}
            />
          </GoogleOAuthProvider>
        )
      )}
      <p className={styles.alt}>¿No tienes cuenta? <Link to="/register">Crear una cuenta</Link></p>
    </div>
  );
}
