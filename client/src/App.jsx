import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import PageTransition from "./components/animations/PageTransition";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import OwnerLogin from "./pages/OwnerLogin";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import PaymentPage from "./pages/PaymentPage";
import AdminUser from "./pages/AdminUser";
import Menu from "./pages/Menu";
import Cart from "./pages/Cart";
import OrderForm from "./pages/OrderForm";
import Orders from "./pages/Orders";
import UserDashboard from "./pages/UserDashboard";
import ProtectedRoute from "./components/ProtectedRoute";

// Owner Pages
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import OwnerOrders from "./pages/owner/OwnerOrders";
import OwnerMenu from "./pages/owner/OwnerMenu";
import OwnerReviews from "./pages/owner/OwnerReviews";
import OwnerProfile from "./pages/owner/OwnerProfile";

import ErrorBoundary from "./components/ErrorBoundary";
import NotFound from "./pages/NotFound";

function App() {
  const location = useLocation();

  return (
    <ErrorBoundary>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
        {/* Public Routes */}
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="/menu" element={<PageTransition><Menu /></PageTransition>} />
        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        <Route path="/register" element={<PageTransition><Register /></PageTransition>} />
        <Route path="/owner/login" element={<PageTransition><OwnerLogin /></PageTransition>} />
        <Route path="/admin/login" element={<PageTransition><AdminLogin /></PageTransition>} />

        {/* Customer Protected Routes */}
        <Route
          path="/cart"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <PageTransition><Cart /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/orderform"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <PageTransition><OrderForm /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <PageTransition><Orders /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/userdashboard"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <PageTransition><UserDashboard /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/payment"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <PageTransition><PaymentPage /></PageTransition>
            </ProtectedRoute>
          }
        />

        {/* Restaurant Owner Protected Routes */}
        <Route
          path="/owner/dashboard"
          element={
            <ProtectedRoute allowedRoles={["restaurant"]}>
              <PageTransition><OwnerDashboard /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/orders"
          element={
            <ProtectedRoute allowedRoles={["restaurant"]}>
              <PageTransition><OwnerOrders /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/menu"
          element={
            <ProtectedRoute allowedRoles={["restaurant"]}>
              <PageTransition><OwnerMenu /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/reviews"
          element={
            <ProtectedRoute allowedRoles={["restaurant"]}>
              <PageTransition><OwnerReviews /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/profile"
          element={
            <ProtectedRoute allowedRoles={["restaurant"]}>
              <PageTransition><OwnerProfile /></PageTransition>
            </ProtectedRoute>
          }
        />

        {/* Legacy Owner Redirects */}
        <Route path="/restaurant-dashboard" element={<Navigate to="/owner/dashboard" replace />} />
        <Route path="/restaurant-orders/:id" element={<Navigate to="/owner/orders" replace />} />

        {/* Admin Protected Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <PageTransition><AdminDashboard /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <PageTransition><AdminUser /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route path="/admin-dashboard" element={<Navigate to="/admin/dashboard" replace />} />

        {/* 404 Catch-All Route */}
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  </ErrorBoundary>
  );
}

export default App;
