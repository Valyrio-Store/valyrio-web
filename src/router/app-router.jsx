import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import PrivateRoute from "./private-route";
import PublicRoute from "./public-route";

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
const AboutPage = lazy(() => import("../store/pages/about-page"));
const NotFoundPage = lazy(() => import("../store/pages/not-found-page"));

// Autenticación
const AuthLayout = lazy(() => import("../store/pages/auth/auth-layout"));
const LoginPage = lazy(() => import("../store/pages/auth/login-page"));
const RegisterPage = lazy(() => import("../store/pages/auth/register-page"));
const ForgotPasswordPage = lazy(() => import("../store/pages/auth/forgot-password-page"));
const ResetPasswordPage = lazy(() => import("../store/pages/auth/reset-password-page"));

// Admin: layout con menú lateral y una ruta por sección (/admin/ordenes, /admin/productos…)
const AdminLayout = lazy(() => import("../admin/admin-layout"));
const AdminDashboard = lazy(() => import("../admin/pages/dashboard-page"));
const AdminOrders = lazy(() => import("../admin/pages/orders-page"));
const AdminCustomOrders = lazy(() => import("../admin/pages/custom-orders-page"));
const AdminProducts = lazy(() => import("../admin/pages/products-page"));
const AdminUsers = lazy(() => import("../admin/pages/users-page"));
const AdminSettings = lazy(() => import("../admin/pages/settings-page"));

const LegacyDetails = () => <Navigate to={`/producto/${useParams().id}`} replace />;

const Fallback = () => <div role="status" aria-label="Cargando" style={{ minHeight: "100vh" }} />;

export default function AppRouter() {
  return (
    <Suspense fallback={<Fallback />}>
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route path="tienda" element={<ShopPage />} />
          <Route path="tienda/:categoria" element={<ShopPage />} />
          <Route path="producto/:id" element={<ProductPage />} />
          <Route path="carrito" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="cuenta" element={<PrivateRoute><AccountPage /></PrivateRoute>} />
          <Route path="nosotros" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="registro" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="recuperar" element={<ForgotPasswordPage />} />
          <Route path="reset-password/:token" element={<ResetPasswordPage />} />
        </Route>

        <Route path="/admin" element={<PrivateRoute requiredRole={1}><AdminLayout /></PrivateRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="ordenes" element={<AdminOrders />} />
          <Route path="encargos" element={<AdminCustomOrders />} />
          <Route path="productos" element={<AdminProducts />} />
          <Route path="usuarios" element={<AdminUsers />} />
          <Route path="ajustes" element={<AdminSettings />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>

        {/* Rutas antiguas → nuevas */}
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="/products" element={<Navigate to="/tienda" replace />} />
        <Route path="/details/:id" element={<LegacyDetails />} />
        <Route path="/Perfil" element={<Navigate to="/cuenta" replace />} />
        <Route path="/acercaDe" element={<Navigate to="/nosotros" replace />} />
        <Route path="/register" element={<Navigate to="/registro" replace />} />
      </Routes>
    </Suspense>
  );
}
