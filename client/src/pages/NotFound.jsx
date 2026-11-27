import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <div className="min-h-[75vh] flex items-center justify-center bg-gray-50 px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-lg bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-gray-100"
        >
          <div className="text-8xl font-black text-orange-500 mb-2 tracking-tight">404</div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 mb-3">
            Page Not Found
          </h1>
          <p className="text-sm text-gray-500 mb-8 leading-relaxed">
            Oops! The meal or page you were looking for seems to have been devoured. Let's get you back on track!
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-3 rounded-xl border border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-50 transition cursor-pointer"
            >
              Go Back
            </button>
            <Link
              to="/"
              className="px-6 py-3 rounded-xl bg-orange-500 text-white font-bold text-sm hover:bg-orange-600 shadow-lg shadow-orange-500/25 transition inline-block"
            >
              Return Home
            </Link>
          </div>
        </motion.div>
      </div>
      <Footer />
    </>
  );
};

export default NotFound;
