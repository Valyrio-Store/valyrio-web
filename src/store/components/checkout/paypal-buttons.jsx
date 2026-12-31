import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { toast } from "sonner";

const CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID;

/** Botones de PayPal: el monto lo calcula la API desde el carrito; aquí solo se inicia y se confirma el pago. */
export function PaypalButtons({ createOrder, onApprove, disabled }) {
  if (!CLIENT_ID) return <p role="alert">PayPal no está configurado en este entorno.</p>;
  // The buttons live in PayPal's iframe, so their white background cannot be styled from here.
  // The dark frame around them makes that white read as part of the design.
  return (
    <div style={{ borderRadius: 16, overflow: "hidden", padding: 10, background: "#1c1a17", border: "1px solid #3a342c" }}>
      <PayPalScriptProvider options={{ clientId: CLIENT_ID, currency: "USD", intent: "capture" }}>
        <PayPalButtons
          style={{ layout: "vertical", shape: "pill", color: "black", label: "pay", height: 48, tagline: false }}
          disabled={disabled}
          createOrder={createOrder}
          onApprove={onApprove}
          onCancel={() => toast.info("Cancelaste el pago. Tu carrito sigue intacto.")}
          onError={(error) => toast.error(error?.message || "PayPal no pudo procesar el pago")}
        />
      </PayPalScriptProvider>
    </div>
  );
}
