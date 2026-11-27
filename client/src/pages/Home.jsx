import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import { useSelector } from "react-redux";
import Topsearch from "../components/Topsearch";
import Menu from "../components/Menu";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";
import SubscriptionPlans from "../components/SubscriptionPlans";
import Feedback from "../components/Feedback";
import api from "../api/axios";
import getImageUrl from "../utils/imageUrl";

const Home = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [restaurants, setRestaurants] = useState([]);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const res = await api.get("/restaurant/all");
        setRestaurants(res.data || []);
      } catch (err) {
        console.error("Failed to fetch restaurants:", err);
      }
    };
    fetchRestaurants();
  }, []);
  return (
    <>
      <Navbar />
      <div className="min-h-screen w-full relative flex items-center justify-center px-10 gap-4 overflow-hidden perspective-1000 bg-gray-50">

        {/* Background Decorative Elements */}
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: "40%" }}
          transition={{ duration: 1 }}
          className="absolute left-10 top-[20%] w-1 bg-gradient-to-b from-orange-400 to-orange-600 rounded-full"
        ></motion.div>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: "20%" }}
          transition={{ duration: 1, delay: 0.5 }}
          className="absolute right-0 bottom-20 h-4 bg-orange-100 rounded-l-full"
        ></motion.div>

        {/* Left Side - Burger Image */}
        <motion.div
          initial={{ x: -100, opacity: 0, rotate: -45 }}
          animate={{ x: 0, opacity: 1, rotate: 0 }}
          transition={{ duration: 1, type: "spring", bounce: 0.4 }}
          className="relative z-10 flex-1 flex justify-center"
        >
          <div className="relative w-96 h-96">
            <div className="absolute inset-0 bg-orange-500 rounded-full blur-3xl opacity-20 animate-pulse"></div>
            <motion.img
              animate={{ y: [-10, 10, -10], rotateZ: [0, 2, 0, -2, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              src="/assets/hero_img.jpg"
              alt="Delicious Burger"
              className="object-cover w-full h-full rounded-full drop-shadow-2xl relative z-10"
            />
          </div>
        </motion.div>

        {/* Center - Text Content */}
        <div className="z-20 flex-1 flex flex-col justify-center items-start text-left p-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ staggerChildren: 0.1 }}
          >
            <motion.h1
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="text-7xl font-black text-gray-800 tracking-tight leading-none"
            >
              Tasty <span className="text-orange-500">Organic</span>
            </motion.h1>
            <motion.h1
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-500"
            >
              Food
            </motion.h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 text-gray-600 text-lg leading-relaxed max-w-md"
          >
            Experience the freshest, most delicious organic meals delivered straight to your doorstep. Satisfy your cravings with quality.
          </motion.p>

          {/* Hero Live Search Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchQuery.trim()) {
                navigate(`/menu?search=${encodeURIComponent(searchQuery.trim())}`);
              } else {
                navigate("/menu");
              }
            }}
            className="mt-6 w-full max-w-md flex items-center bg-white rounded-full p-1.5 shadow-lg border border-gray-200 focus-within:ring-2 focus-within:ring-orange-500"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes, sushi, pizza..."
              className="flex-1 px-4 py-2 text-sm text-gray-800 bg-transparent focus:outline-none"
            />
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-full text-sm font-bold transition shadow-sm cursor-pointer"
            >
              Search
            </button>
          </form>

          <div className="flex gap-4 items-center mt-6">
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0px 10px 25px rgba(249, 115, 22, 0.5)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/menu")}
              className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-7 py-3 rounded-full font-bold text-lg shadow-lg hover:shadow-orange-500/30 transition-all flex items-center gap-2 cursor-pointer"
            >
              Order Now
            </motion.button>
          </div>
        </div>

        {/* Right Side - Floating Image */}
        <motion.div
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.2 }}
          className="relative z-10 flex-1 flex justify-center"
        >
          <motion.div
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="relative w-80 h-80"
          >
            <img
              src="/assets/heroimag2.jpg"
              alt="Food Spread"
              className="object-cover w-full h-full rounded-2xl rotate-6 shadow-2xl border-4 border-white"
            />
            <div className="absolute -bottom-10 -left-10 bg-white p-4 rounded-xl shadow-xl flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-full text-green-600 font-bold">🌿</div>
              <div>
                <p className="text-sm font-bold text-gray-800">100% Organic</p>
                <p className="text-xs text-gray-500">Fresh Ingredients</p>
              </div>
            </div>
          </motion.div>
        </motion.div>

      </div>

      <Topsearch />

      {/* Featured Partner Restaurants Section */}
      {restaurants.length > 0 && (
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h4 className="text-orange-500 uppercase font-bold text-xs tracking-wider">Top Rated</h4>
              <h2 className="text-3xl font-black text-gray-900 mt-1">Featured Restaurants</h2>
            </div>
            <button
              onClick={() => navigate("/menu")}
              className="text-orange-600 font-semibold text-sm hover:underline flex items-center gap-1 cursor-pointer"
            >
              See all dishes →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {restaurants.map((rest) => (
              <motion.div
                key={rest._id}
                whileHover={{ y: -5 }}
                className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-md hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between"
                onClick={() => navigate(`/menu?restaurant=${rest._id}`)}
              >
                <div>
                  <div className="relative h-44 overflow-hidden bg-gray-100">
                    <img
                      src={getImageUrl(rest.image)}
                      alt={rest.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/assets/banner1.jpg";
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-bold text-gray-900 shadow-sm flex items-center gap-1">
                      ⭐ {rest.rating || "4.8"}
                    </div>
                    {rest.isOpen ? (
                      <div className="absolute bottom-3 left-3 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        Open Now
                      </div>
                    ) : (
                      <div className="absolute bottom-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        Closed
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-lg text-gray-900">{rest.name}</h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-1">{rest.location}</p>
                    <div className="flex flex-wrap gap-1 mt-3">
                      {rest.cuisines?.map((c) => (
                        <span key={c} className="text-[11px] bg-orange-50 text-orange-700 px-2 py-0.5 rounded-md font-medium">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-gray-50 flex items-center justify-between text-xs text-gray-500">
                  <span>⏱ {rest.deliveryTimeMins || 30} mins delivery</span>
                  <span className="text-orange-600 font-bold hover:underline">View Menu</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className=" mt-10 h-screen w-full bg-[#0e1317] flex items-center  justify-between px-30 relative py-10"
      >
        <div className="absolute top-1 tracking-[1rem]">
          <motion.h1
            initial={{ x: -200, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="text-[#45454686] text-9xl font-bold font-sans"
          >
            SPECIAL DEAL
          </motion.h1>
        </div>
        <div className="z-10 text-white">
          <img src="/assets/text.png" alt="text" />
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-5xl font-bold leading-16"
          >
            Special deal offer for
          </motion.h1>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-5xl font-bold leading-16"
          >
            this week
          </motion.h1>
          <motion.button
            onClick={() => navigate("/menu")}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="bg-orange-500 hover:bg-white transition-all hover:text-orange-500 hover:border-orange-500 border border-orange-500 rounded-md shadow-md p-2 cursor-pointer mt-10 text-lg font-semibold text-white"
            aria-label="Order Now"
          >
            Order Now
          </motion.button>
        </div>
        <div className="h-[75%] z-10 flex items-center justify-center">
          <motion.img
            initial={{ scale: 0.8, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
            src="/assets/steak.webp" alt="steak" className="h-full w-full"
          />
        </div>
      </motion.div>
      <SubscriptionPlans />
      <div
        className="flex w-full items-center justify-center h-70"
        style={{
          background: "url(/assets/banner1.jpg)",
          backgroundRepeat: "no-repeat",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        }}
      ></div>
      <Menu />
      <Feedback />
      <Footer />
    </>
  );
};

export default Home;
