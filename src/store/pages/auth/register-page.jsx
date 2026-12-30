import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { register } from "../../../api/auth";
import { USE_MOCK } from "../../../config/app";
import { useDocumentTitle } from "../../hooks/use-document-title";
import { Button } from "../../components/ui/button";
import { Field } from "../../components/ui/field";
import { PASSWORD_HINT, emailError, nameError, passwordError, phoneError } from "../../../lib/validators";
import { PasswordField } from "./password-field";
import styles from "./auth.module.css";

const EMPTY = { nombres: "", apellidos: "", correo: "", telefono: "", direccion: "", contrasena: "" };

export default function RegisterPage() {
  useDocumentTitle("Crear cuenta");
  const navigate = useNavigate();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er));
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    const nameErr = nameError(values.nombres, "El nombre");
    if (nameErr) errs.nombres = nameErr;
    const lastErr = nameError(values.apellidos, "El apellido");
    if (lastErr) errs.apellidos = lastErr;
    const mailErr = emailError(values.correo);
    if (mailErr) errs.correo = mailErr;
    const phoneErr = phoneError(values.telefono, { required: !USE_MOCK });
    if (phoneErr) errs.telefono = phoneErr;
    if (!USE_MOCK && values.direccion.trim().length < 5) errs.direccion = "Escribe tu dirección de entrega.";
    const passErr = passwordError(values.contrasena);
    if (passErr) errs.contrasena = passErr;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await register(values.nombres, values.apellidos, values.correo, values.direccion, values.contrasena, values.telefono.trim());
      toast.success("Cuenta creada. Ya puedes iniciar sesión.");
      navigate("/login");
    } catch (error) {
      toast.error(error.message || "No se pudo crear la cuenta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.card}>
      <div>
        <p className="eyebrow">Únete</p>
        <h1>Crea tu cuenta</h1>
      </div>
      <form onSubmit={submit} noValidate>
        <div className={styles.grid2}>
          <Field label="Nombres" autoComplete="given-name" value={values.nombres} onChange={set("nombres")} error={errors.nombres} />
          <Field label="Apellidos" autoComplete="family-name" value={values.apellidos} onChange={set("apellidos")} error={errors.apellidos} />
        </div>
        <Field label="Correo electrónico" type="email" autoComplete="email" value={values.correo} onChange={set("correo")} error={errors.correo} />
        <Field label={USE_MOCK ? "Teléfono (opcional)" : "Teléfono"} type="tel" autoComplete="tel" inputMode="tel" placeholder="8888 1234" value={values.telefono} error={errors.telefono} onChange={set("telefono")} hint={USE_MOCK ? undefined : "Para avisarte de tu pedido y que el motorizado te ubique."} />
        <Field label={USE_MOCK ? "Dirección (opcional)" : "Dirección de entrega"} autoComplete="street-address" value={values.direccion} error={errors.direccion} onChange={set("direccion")} />
        <PasswordField label="Contraseña" autoComplete="new-password" value={values.contrasena} onChange={set("contrasena")} error={errors.contrasena} hint={PASSWORD_HINT} />
        <Button type="submit" variant="gold" size="lg" full className={styles.submit} loading={loading}>Crear cuenta</Button>
      </form>
      <p className={styles.alt}>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
    </div>
  );
}
