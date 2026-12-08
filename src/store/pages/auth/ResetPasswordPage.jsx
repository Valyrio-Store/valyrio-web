import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { resetPassword } from "../../../Api/user/authApi";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { Button } from "../../components/ui/Button";
import { PasswordField } from "./PasswordField";
import styles from "./Auth.module.css";

export default function ResetPasswordPage() {
  useDocumentTitle("Nueva contraseña");
  const { token } = useParams();
  const navigate = useNavigate();
  const [pass, setPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (pass.length < 8) return setError("Mínimo 8 caracteres.");
    if (pass !== confirm) return setError("Las contraseñas no coinciden.");
    setError("");
    setLoading(true);
    try {
      await resetPassword(token, pass);
      toast.success("Contraseña actualizada");
      navigate("/login");
    } catch {
      setError("El enlace expiró o no es válido.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.card}>
      <div>
        <p className="eyebrow">Casi listo</p>
        <h1>Crea una nueva contraseña</h1>
      </div>
      <form onSubmit={submit} noValidate>
        <PasswordField label="Nueva contraseña" autoComplete="new-password" value={pass} onChange={(e) => setPass(e.target.value)} />
        <PasswordField label="Confirmar contraseña" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={error || undefined} />
        <Button type="submit" variant="gold" size="lg" full className={styles.submit} loading={loading}>Guardar contraseña</Button>
      </form>
    </div>
  );
}
