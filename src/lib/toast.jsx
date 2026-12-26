import { Toaster } from "sonner";
import "./toast.css";

/** Avisos de la tienda y el admin (Sonner): tarjeta oscura con filo dorado, igual en tema claro y oscuro. */
export default function Toasts() {
  return (
    <Toaster
      position="top-right"
      offset={{ top: 112, right: 16 }}
      mobileOffset={{ top: 128, right: 12, left: 12 }}
      theme="dark"
      closeButton
      visibleToasts={4}
      duration={3500}
      gap={10}
      toastOptions={{ classNames: { toast: "vt", title: "vt-title", closeButton: "vt-close" } }}
    />
  );
}
