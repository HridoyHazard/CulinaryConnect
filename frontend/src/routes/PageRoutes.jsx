import React, { Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Loader from "../components/Loading/Loader";
import { AdminRoute, ProtectedRoute } from "./ProtectedRoute";
import NotFound from "../pages/NotFound";

const HomePage = React.lazy(() => import("../pages/HomePage"));
const MenuPage = React.lazy(() => import("../pages/MenuPage"));
const CartPage = React.lazy(() => import("../pages/CartPage"));
const TablePage = React.lazy(() => import("../pages/TablePage"));
const TableDetail = React.lazy(() => import("../pages/TableDetail"));
const Login = React.lazy(() => import("../Validate/Login"));
const Register = React.lazy(() => import("../Validate/Register"));
const Logout = React.lazy(() => import("../Validate/Logout"));
const UserProfile = React.lazy(() => import("../Validate/UserProfile"));
const AdminUserProfile = React.lazy(
  () => import("../pages/AdminUserProfile")
);
const Information = React.lazy(() => import("../components/Booking/Information"));
const TableBook = React.lazy(() => import("../components/Booking/TableBook"));
const Checkout = React.lazy(() => import("../components/Booking/Checkout"));
const Bookings = React.lazy(() => import("../components/Booking/Bookings"));

const PageRoutes = () => (
  <Suspense fallback={<Loader label="Setting the table…" />}>
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="/menu" element={<MenuPage />} />
      <Route path="/tables" element={<TablePage />} />
      <Route path="/tables/:id" element={<TableDetail />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/logout" element={<Logout />} />

      <Route
        path="/cart"
        element={
          <ProtectedRoute>
            <CartPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/information"
        element={
          <ProtectedRoute>
            <Information />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tablebook"
        element={
          <ProtectedRoute>
            <TableBook />
          </ProtectedRoute>
        }
      />
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bookings"
        element={
          <ProtectedRoute>
            <Bookings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <UserProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/adminprofile"
        element={
          <AdminRoute>
            <AdminUserProfile />
          </AdminRoute>
        }
      />

      <Route path="/orders" element={<Navigate to="/bookings" replace />} />
      <Route
        path="/orders/:id"
        element={<Navigate to="/bookings" replace />}
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Suspense>
);

export default PageRoutes;
