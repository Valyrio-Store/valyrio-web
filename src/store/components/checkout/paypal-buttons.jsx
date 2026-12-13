import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { toast } from "react-toastify";

const CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID;

/** Botones de PayPal: el monto lo calcula la API desde el carrito; aquí solo se inicia y se confirma el pago. */
export function PaypalButtons({ createOrder, onApprove, disabled }) {
  if (!CLIENT_ID) return <p role="alert">PayPal no está configurado en este entorno.</p>;
  return (
    <PayPalScriptProvider options={{ clientId: CLIENT_ID, currency: "USD", intent: "capture" }}>
      <PayPalButtons
        style={{ layout: "vertical", shape: "pill", label: "pay" }}
        disabled={disabled}
        createOrder={createOrder}
        onApprove={onApprove}
        onCancel={() => toast.info("Cancelaste el pago. Tu carrito sigue intacto.")}
        onError={(error) => toast.error(error?.message || "PayPal no pudo procesar el pago")}
      />
    </PayPalScriptProvider>
  );
}
