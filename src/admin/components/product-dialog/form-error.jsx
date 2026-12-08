import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";

/** Mensaje de error de un campo, con su ícono. */
export default function FormError({ id, children }) {
  return (
    <p className="pd-error" id={id}>
      <ErrorOutlineRoundedIcon aria-hidden="true" /> {children}
    </p>
  );
}
