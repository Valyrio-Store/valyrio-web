import Ajustes from "../../Components/admin/Ajustes";
import { PageHeader } from "../components/ui";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Ajustes" subtitle="Tu perfil de administrador y la seguridad de la cuenta." />
      <Ajustes />
    </>
  );
}
