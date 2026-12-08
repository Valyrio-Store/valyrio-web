import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./styles.css";
import "./lib/colorMode";
import AuthProvider from "./Auth/user/context/AuthProvider.jsx";
import App from "./App.jsx";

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
