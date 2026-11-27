import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiShoppingCart } from "react-icons/fi";
import { FaRegUser } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/Slice/authSlice";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.cartItems);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex justify-between items-center px-6 py-3.5 bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100 z-50 sticky top-0"
    >
      <Link to="/" className="flex items-center gap-2">
        <motion.span
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="text-2xl font-black text-orange-500 tracking-tight"
        >
          FoodHub
        </motion.span>
      </Link>

      <div className="hidden md:flex space-x-6 text-sm font-semibold">
        <Link to="/" className="text-gray-700 hover:text-orange-500 transition">
          Home
        </Link>
        <Link to="/menu" className="text-gray-700 hover:text-orange-500 transition">
          Menu
        </Link>
        {user?.role === "customer" && (
          <>
            <Link to="/orders" className="text-gray-700 hover:text-orange-500 transition">
              My Orders
            </Link>
            <Link to="/userdashboard" className="text-gray-700 hover:text-orange-500 transition">
              Subscription
            </Link>
          </>
        )}
        {user?.role === "restaurant" && (
          <Link
            to="/owner/dashboard"
            className="text-orange-600 font-bold hover:text-orange-700 transition"
          >
            Owner Console →
          </Link>
        )}
        {user?.role === "admin" && (
          <Link
            to="/admin/dashboard"
            className="text-purple-600 font-bold hover:text-purple-700 transition"
          >
            Admin Console →
          </Link>
        )}
      </div>

      <div className="flex items-center space-x-4">
        {/* Cart Link with Animated Badge */}
        <Link
          to="/cart"
          className="relative flex items-center gap-1.5 text-gray-700 hover:text-orange-500 text-sm font-semibold p-2 rounded-xl hover:bg-orange-50 transition"
        >
          <motion.div whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}>
            <FiShoppingCart className="text-xl text-orange-500" />
          </motion.div>
          <span>Cart</span>
          {totalCartCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              key={totalCartCount}
              className="absolute -top-1 -right-1 bg-orange-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-pulse"
            >
              {totalCartCount}
            </motion.span>
          )}
        </Link>

        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-gray-600 hidden sm:inline">
              Hi, {user.name?.split(" ")[0]}
            </span>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="bg-red-50 text-red-600 hover:bg-red-600 hover:text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition border border-red-200 cursor-pointer"
            >
              Logout
            </motion.button>
          </div>
        ) : (
          <Link
            to="/login"
            className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded-xl text-white text-xs font-bold transition shadow-sm"
          >
            <FaRegUser /> Login
          </Link>
        )}
      </div>
    </motion.nav>
  );
};

export default Navbar;
