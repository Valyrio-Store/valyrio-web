import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import PrivateRoute from "./user/PrivateRoute";
import PublicRoute from "./user/PublicRoute";

/*
 * Todas las páginas se cargan con React.lazy: el admin (MUI, charts, jsPDF…)
 * queda en chunks separados y la tienda pública no descarga nada de eso.
 */

// Tienda pública (rediseño)
const StoreLayout = lazy(() => import("../store/components/layout/StoreLayout"));
const HomePage = lazy(() => import("../store/pages/HomePage"));
const ShopPage = lazy(() => import("../store/pages/ShopPage"));
const ProductPage = lazy(() => import("../store/pages/ProductPage"));
const CartPage = lazy(() => import("../store/pages/CartPage"));
const CheckoutPage = lazy(() => import("../store/pages/CheckoutPage"));
const AccountPage = lazy(() => import("../store/pages/AccountPage"));
const AboutPage = lazy(() => import("../store/pages/AboutPage"));
const NotFoundPage = lazy(() => import("../store/pages/NotFoundPage"));

// Autenticación
const AuthLayout = lazy(() => import("../store/pages/auth/AuthLayout"));
const LoginPage = lazy(() => import("../store/pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("../store/pages/auth/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("../store/pages/auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("../store/pages/auth/ResetPasswordPage"));

// Admin: layout con menú lateral y una ruta por sección (/admin/ordenes, /admin/productos…)
const AdminLayout = lazy(() => import("../admin/AdminLayout"));
const AdminDashboard = lazy(() => import("../admin/pages/DashboardPage"));
const AdminOrders = lazy(() => import("../admin/pages/OrdersPage"));
const AdminEncargos = lazy(() => import("../admin/pages/EncargosPage"));
const AdminProducts = lazy(() => import("../admin/pages/ProductsPage"));
const AdminUsers = lazy(() => import("../admin/pages/UsersPage"));
const AdminSettings = lazy(() => import("../admin/pages/SettingsPage"));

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
          <Route path="encargos" element={<AdminEncargos />} />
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
