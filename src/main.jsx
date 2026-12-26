import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./styles.css";
import "./lib/color-mode";
import AuthProvider from "./auth/auth-provider.jsx";
import App from "./app.jsx";
import Toasts from "./lib/toast.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Toasts />
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
