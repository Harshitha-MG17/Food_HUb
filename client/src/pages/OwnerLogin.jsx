import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../redux/Slice/authSlice";
import api from "../api/axios";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaEye, FaEyeSlash, FaUtensils, FaChartLine, FaBell, FaShieldAlt } from "react-icons/fa";

const OwnerLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      const res = await api.post("/auth/owner-login", { email, password });
      dispatch(loginSuccess(res.data));
      navigate("/owner/dashboard");
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        "Invalid email or password for restaurant owner portal.";
      setErrorMessage(msg);
      console.error("Owner login failed:", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col md:flex-row items-stretch justify-center">
      {/* Charcoal Brand Pitch Side Panel */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full md:w-5/12 bg-gradient-to-br from-gray-900 via-gray-900 to-black p-8 md:p-14 flex flex-col justify-between border-b md:border-b-0 md:border-r border-gray-800 text-white"
      >
        <div>
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="text-3xl font-black text-orange-500 tracking-tight">FoodHub</span>
            <span className="px-2 py-0.5 text-xs font-bold uppercase tracking-wider bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-md">
              For Restaurants
            </span>
          </Link>
          <div className="mt-12 space-y-4">
            <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">
              Manage your kitchen with <span className="text-orange-500">real-time precision</span>.
            </h1>
            <p className="text-gray-400 text-sm leading-relaxed">
              Accept live orders instantly, customize dishes, manage operating hours, and track growth analytics seamlessly in one place.
            </p>
          </div>
        </div>

        <div className="my-8 md:my-0 space-y-4">
          <div className="flex items-center gap-3 text-sm text-gray-300">
            <div className="p-2 bg-orange-500/10 text-orange-400 rounded-lg">
              <FaUtensils />
            </div>
            <span>Instant order tracking & live Kanban dispatcher</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-300">
            <div className="p-2 bg-orange-500/10 text-orange-400 rounded-lg">
              <FaChartLine />
            </div>
            <span>Revenue trends, top selling dishes & order metrics</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-300">
            <div className="p-2 bg-orange-500/10 text-orange-400 rounded-lg">
              <FaBell />
            </div>
            <span>Audio & real-time toast alerts for incoming tickets</span>
          </div>
        </div>

        <div className="text-xs text-gray-500 border-t border-gray-800 pt-4 flex items-center justify-between">
          <span>Protected Restaurant Partner Portal</span>
          <span className="flex items-center gap-1 text-gray-400"><FaShieldAlt /> 256-bit SSL</span>
        </div>
      </motion.div>

      {/* Login Form Panel */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full md:w-7/12 bg-gray-900/60 backdrop-blur-sm p-8 md:p-14 flex items-center justify-center"
      >
        <div className="w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">Partner Sign In</h2>
            <p className="text-gray-400 text-sm mt-1">Access your restaurant management console</p>
          </div>

          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-3.5 bg-red-950/50 border border-red-800/80 text-red-300 rounded-xl text-sm font-medium"
            >
              {errorMessage}
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Restaurant Owner Email
              </label>
              <input
                type="email"
                placeholder="owner@yourrestaurant.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 bg-gray-800/80 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 pr-10 bg-gray-800/80 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-200 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-orange-500/20 transition cursor-pointer disabled:bg-gray-700 flex items-center justify-center gap-2 text-sm mt-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Authenticating...
                </>
              ) : (
                "Launch Dashboard"
              )}
            </motion.button>
          </form>

          {/* Helper Links */}
          <div className="mt-8 pt-6 border-t border-gray-800 space-y-3 text-xs text-center">
            <p className="text-gray-400">
              Want to list your restaurant on FoodHub?{" "}
              <span className="text-orange-400 font-semibold">Contact FoodHub admin.</span>
            </p>
            <p>
              <Link to="/login" className="text-gray-400 hover:text-orange-400 font-medium transition">
                Not a restaurant owner? Customer login →
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default OwnerLogin;
