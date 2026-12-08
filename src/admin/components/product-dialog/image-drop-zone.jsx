import { useMemo, useRef, useState } from "react";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import { toast } from "react-toastify";
import FormError from "./form-error";
import { MAX_MB, urlOf } from "./product-form";

/** Zona para subir una imagen: clic o arrastrar, con vista previa. */
export default function ImageDropZone({ label, value, onChange, error, big, id }) {
  const [over, setOver] = useState(false);
  const input = useRef();
  const url = useMemo(() => urlOf(value), [value]);

  const take = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Ese archivo no es una imagen.");
    if (file.size > MAX_MB * 1024 * 1024) return toast.error(`La imagen pesa más de ${MAX_MB} MB.`);
    onChange(file);
  };

  return (
    <div className={`pd-drop${big ? " pd-drop--big" : ""}`} data-over={over || undefined} data-invalid={error ? "" : undefined} data-filled={url ? "" : undefined}>
      <input
        ref={input}
        id={id}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label={label}
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        className="pd-drop__target"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          take(e.dataTransfer.files?.[0]);
        }}
        aria-describedby={error ? `${id}-err` : undefined}
      >
        {url ? (
          <>
            <img src={url} alt="" />
            <span className="pd-drop__overlay">Cambiar imagen</span>
          </>
        ) : (
          <span className="pd-drop__empty">
            {big ? <CloudUploadOutlinedIcon /> : <ImageOutlinedIcon />}
            <b>{label}</b>
            <span className="faint">{big ? `Arrastra aquí o haz clic · JPG, PNG o WebP hasta ${MAX_MB} MB` : "Arrastra o haz clic"}</span>
          </span>
        )}
      </button>
      {value instanceof File && (
        <span className="pd-drop__file" title={value.name}>
          {value.name} · {(value.size / 1024).toFixed(0)} KB
        </span>
      )}
      {error && <FormError id={`${id}-err`}>{error}</FormError>}
    </div>
  );
}
