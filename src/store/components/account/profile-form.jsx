import { useEffect, useState } from "react";
import { toast } from "sonner";
import { compact, emailError, nameError, phoneError } from "../../../lib/validators";
import { updateProfile } from "../../../api/profile";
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
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (profile) setValues(toValues(profile));
  }, [profile]);

  if (!values) return <ProfileFormSkeleton />;
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = compact({
      nombres: nameError(values.nombres, "El nombre"),
      apellidos: nameError(values.apellidos, "El apellido"),
      correo: emailError(values.correo),
      telefono: phoneError(values.telefono),
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      await updateProfile(values);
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
        <Field label="Nombres" error={errors.nombres} value={values.nombres} onChange={set("nombres")} autoComplete="given-name" required />
        <Field label="Apellidos" error={errors.apellidos} value={values.apellidos} onChange={set("apellidos")} autoComplete="family-name" required />
        <Field label="Correo" error={errors.correo} type="email" value={values.correo} onChange={set("correo")} autoComplete="email" required />
        <Field label="Teléfono" type="tel" inputMode="tel" maxLength={25} error={errors.telefono} hint="Opcional. Ejemplo: 8888 1234." value={values.telefono} onChange={set("telefono")} autoComplete="tel" />
      </div>
      <Field label="Dirección de entrega" value={values.direccion} onChange={set("direccion")} autoComplete="street-address" />
      <div>
        <Button type="submit" loading={saving}>Guardar cambios</Button>
      </div>
    </form>
  );
}
