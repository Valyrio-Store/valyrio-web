import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { updateUserData } from "../../../api/profile";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Skeleton } from "../ui/skeleton";
import styles from "./account.module.css";

const toValues = (profile) => ({
  nombres: profile.persona.nombres,
  apellidos: profile.persona.apellidos,
  correo: profile.correo,
  telefono: profile.telefono ?? "",
  direccion: profile.persona.direccion ?? "",
});

function ProfileFormSkeleton() {
  return (
    <div className={styles.form} aria-busy="true">
      <div className={styles.grid2}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} height={68} radius="var(--radius)" />
        ))}
      </div>
      <Skeleton height={68} radius="var(--radius)" />
    </div>
  );
}

/** Pestaña "Mis datos": nombre, correo, teléfono y dirección de entrega. */
export function ProfileForm({ profile, onSaved }) {
  const [values, setValues] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) setValues(toValues(profile));
  }, [profile]);

  if (!values) return <ProfileFormSkeleton />;
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserData(values);
      toast.success("Datos actualizados");
      onSaved();
    } catch {
      toast.error("No se pudieron guardar los cambios");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className={styles.form}>
      <div className={styles.grid2}>
        <Field label="Nombres" value={values.nombres} onChange={set("nombres")} autoComplete="given-name" required />
        <Field label="Apellidos" value={values.apellidos} onChange={set("apellidos")} autoComplete="family-name" required />
        <Field label="Correo" type="email" value={values.correo} onChange={set("correo")} autoComplete="email" required />
        <Field label="Teléfono" type="tel" value={values.telefono} onChange={set("telefono")} autoComplete="tel" />
      </div>
      <Field label="Dirección de entrega" value={values.direccion} onChange={set("direccion")} autoComplete="street-address" />
      <div>
        <Button type="submit" loading={saving}>Guardar cambios</Button>
      </div>
    </form>
  );
}
