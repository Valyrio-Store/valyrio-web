import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import PrivateRoute from "./private-route";
import PublicRoute from "./public-route";
import LegacyRedirect from "./legacy-redirect";
import { LEGACY_ROUTES } from "./legacy-routes";
import { PASSWORD_RESET_ENABLED } from "../config/app";

/*
 * Todas las páginas se cargan con React.lazy: el admin (MUI, charts, jsPDF…)
 * queda en chunks separados y la tienda pública no descarga nada de eso.
 */

// Tienda pública (rediseño)
const StoreLayout = lazy(() => import("../store/components/layout/store-layout"));
const HomePage = lazy(() => import("../store/pages/home-page"));
const ShopPage = lazy(() => import("../store/pages/shop-page"));
const ProductPage = lazy(() => import("../store/pages/product-page"));
const CartPage = lazy(() => import("../store/pages/cart-page"));
const CheckoutPage = lazy(() => import("../store/pages/checkout-page"));
const AccountPage = lazy(() => import("../store/pages/account-page"));
const CourierPage = lazy(() => import("../courier/courier-page"));
const AboutPage = lazy(() => import("../store/pages/about-page"));
const NotFoundPage = lazy(() => import("../store/pages/not-found-page"));

// Autenticación
const AuthLayout = lazy(() => import("../store/pages/auth/auth-layout"));
const LoginPage = lazy(() => import("../store/pages/auth/login-page"));
const RegisterPage = lazy(() => import("../store/pages/auth/register-page"));
const ForgotPasswordPage = lazy(() => import("../store/pages/auth/forgot-password-page"));
const ResetPasswordPage = lazy(() => import("../store/pages/auth/reset-password-page"));

// Admin: layout con menú lateral y una ruta por sección (/admin/orders, /admin/products…)
const AdminLayout = lazy(() => import("../admin/admin-layout"));
const AdminDashboard = lazy(() => import("../admin/pages/dashboard-page"));
const AdminOrders = lazy(() => import("../admin/pages/orders-page"));
const AdminCustomOrders = lazy(() => import("../admin/pages/custom-orders-page"));
const AdminProducts = lazy(() => import("../admin/pages/products-page"));
const AdminUsers = lazy(() => import("../admin/pages/users-page"));
const AdminEmails = lazy(() => import("../admin/pages/emails-page"));
const AdminSettings = lazy(() => import("../admin/pages/settings-page"));

const Fallback = () => <div role="status" aria-label="Cargando" style={{ minHeight: "100vh" }} />;

export default function AppRouter() {
  return (
    <Suspense fallback={<Fallback />}>
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="shop/:category" element={<ShopPage />} />
          <Route path="product/:id" element={<ProductPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="account" element={<PrivateRoute><AccountPage /></PrivateRoute>} />
          <Route path="courier" element={<PrivateRoute requiredRole={3}><CourierPage /></PrivateRoute>} />
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          {/* Apagado mientras el API no pueda enviar correo: las URLs mandan al login. */}
          <Route path="forgot-password" element={PASSWORD_RESET_ENABLED ? <ForgotPasswordPage /> : <Navigate to="/login" replace />} />
          <Route path="reset-password/:token" element={PASSWORD_RESET_ENABLED ? <ResetPasswordPage /> : <Navigate to="/login" replace />} />
        </Route>

        <Route path="/admin" element={<PrivateRoute requiredRole={1}><AdminLayout /></PrivateRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="custom-orders" element={<AdminCustomOrders />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="emails" element={<AdminEmails />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>

        {/* URLs antiguas → actuales (ver legacy-routes.js) */}
        {LEGACY_ROUTES.map(({ from, to }) => (
          <Route key={from} path={from} element={<LegacyRedirect to={to} />} />
        ))}
      </Routes>
    </Suspense>
  );
}
