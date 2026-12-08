import { useState } from "react";
import { Field } from "../../components/ui/Field";
import styles from "./Auth.module.css";

/** Campo de contraseña con botón para mostrarla u ocultarla. */
export function PasswordField(props) {
  const [show, setShow] = useState(false);
  return (
    <Field
      type={show ? "text" : "password"}
      {...props}
      end={
        <button type="button" className={styles.passToggle} onClick={() => setShow((s) => !s)} aria-pressed={show}
          aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}>
          {show ? "Ocultar" : "Mostrar"}
        </button>
      }
    />
  );
}
