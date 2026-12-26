import { useState } from "react";
import { passwordError } from "../../../lib/validators";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { resetPassword } from "../../../api/auth";
import { useDocumentTitle } from "../../hooks/use-document-title";
import { Button } from "../../components/ui/button";
import { PasswordField } from "./password-field";
import styles from "./auth.module.css";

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
    const passErr = passwordError(pass);
    if (passErr) return setError(passErr);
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
