import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../redux/Slice/authSlice";
import api from "../api/axios";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { fadeIn3D } from "../utils/animationVariants";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const Login = () => {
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
      const res = await api.post("/auth/login", { email, password });
      dispatch(loginSuccess(res.data));
      navigate("/menu");
    } catch (error) {
      const msg = error.response?.data?.message || "Invalid email or password";
      setErrorMessage(msg);
      console.error("Login failed:", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 perspective-1000 px-4">
      <motion.div
        variants={fadeIn3D("up", 0.1)}
        initial="hidden"
        animate="show"
        className="w-full max-w-md bg-white shadow-xl p-8 rounded-2xl transform-style-3d border border-orange-100"
      >
        <div className="text-center mb-6">
          <Link to="/" className="text-3xl font-black text-orange-500 tracking-tight">
            FoodHub
          </Link>
          <h2 className="text-2xl font-bold text-gray-800 mt-2">Customer Login</h2>
          <p className="text-sm text-gray-500 mt-1">Sign in to order your favorite meals</p>
        </div>

        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm text-center font-medium"
          >
            {errorMessage}
          </motion.div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
              Email Address
            </label>
            <motion.input
              whileFocus={{ scale: 1.01 }}
              type="email"
              placeholder="you@example.com"
              className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all bg-gray-50"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
              Password
            </label>
            <div className="relative">
              <motion.input
                whileFocus={{ scale: 1.01 }}
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="w-full p-3 pr-10 border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all bg-gray-50"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02, backgroundColor: "#ea580c", boxShadow: "0px 5px 15px rgba(234, 88, 12, 0.4)" }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 text-white p-3.5 rounded-xl font-bold hover:bg-orange-600 transition shadow-md disabled:bg-gray-400 cursor-pointer flex justify-center items-center gap-2"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Logging in...
              </>
            ) : (
              "Sign In"
            )}
          </motion.button>
        </form>

        <div className="mt-6 text-center space-y-2 text-sm">
          <p className="text-gray-600">
            Don't have an account?{" "}
            <Link to="/register" className="font-semibold text-orange-500 hover:underline">
              Register here
            </Link>
          </p>
          <div className="border-t pt-3 mt-3">
            <Link to="/owner/login" className="text-gray-500 hover:text-orange-500 text-xs font-medium">
              Restaurant Partner Login →
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
