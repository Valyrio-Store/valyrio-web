import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { register } from "../../../Api/user/authApi";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { Button } from "../../components/ui/Button";
import { Field } from "../../components/ui/Field";
import { PasswordField } from "./PasswordField";
import styles from "./Auth.module.css";

const EMPTY = { nombres: "", apellidos: "", correo: "", direccion: "", contrasena: "" };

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
    if (!values.nombres.trim()) errs.nombres = "Requerido.";
    if (!values.apellidos.trim()) errs.apellidos = "Requerido.";
    if (!/^\S+@\S+\.\S+$/.test(values.correo)) errs.correo = "Escribe un correo válido.";
    if (values.contrasena.length < 8) errs.contrasena = "Mínimo 8 caracteres.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await register(values.nombres, values.apellidos, values.correo, values.direccion, values.contrasena);
      toast.success("Cuenta creada. Ya puedes iniciar sesión.");
      navigate("/login");
    } catch {
      toast.error("No se pudo crear la cuenta.");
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
        <Field label="Dirección (opcional)" autoComplete="street-address" value={values.direccion} onChange={set("direccion")} />
        <PasswordField label="Contraseña" autoComplete="new-password" value={values.contrasena} onChange={set("contrasena")} error={errors.contrasena} hint="Mínimo 8 caracteres." />
        <Button type="submit" variant="gold" size="lg" full className={styles.submit} loading={loading}>Crear cuenta</Button>
      </form>
      <p className={styles.alt}>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
    </div>
  );
}
