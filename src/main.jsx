import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./styles.css";
import "./lib/color-mode";
import AuthProvider from "./auth/auth-provider.jsx";
import App from "./app.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ToastContainer position="bottom-right" theme="dark" autoClose={3000} newestOnTop />
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
