import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { tiltHover } from "../utils/animationVariants";

const Topsearch = () => {
  const categories = [
    { name: "Indian", image: "/assets/topsearch/1.avif", label: "Indian Curry" },
    { name: "Italian", image: "/assets/topsearch/2.avif", label: "Pizza & Pasta" },
    { name: "Chinese", image: "/assets/topsearch/3.avif", label: "Noodles & Dimsum" },
    { name: "Mexican", image: "/assets/topsearch/4.avif", label: "Tacos & Burritos" },
    { name: "Japanese", image: "/assets/topsearch/5.avif", label: "Ramen & Sushi" },
    { name: "All", image: "/assets/topsearch/6.avif", label: "Chef Specials" },
  ];

  return (
    <div className="px-6 md:px-20 flex flex-col items-center justify-center bg-gray-50 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-6xl shadow-sm border border-gray-200 rounded-2xl p-6 bg-white"
      >
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-800">What's on your mind?</h2>
          <p className="text-sm text-gray-500">Explore authentic cuisines curated from the best kitchens</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((cat, index) => (
            <motion.div
              key={cat.name}
              variants={tiltHover}
              whileHover="hover"
              whileTap="tap"
              className="text-center group"
            >
              <Link
                to={cat.name === "All" ? "/menu" : `/menu?cuisine=${encodeURIComponent(cat.name)}`}
                className="flex flex-col items-center"
              >
                <div className="w-24 h-24 md:w-28 md:h-28 overflow-hidden rounded-full shadow-md group-hover:shadow-orange-500/20 group-hover:ring-4 group-hover:ring-orange-400 transition-all mb-2 bg-orange-50">
                  <motion.img
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.08 }}
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                  />
                </div>
                <span className="text-sm font-bold text-gray-800 group-hover:text-orange-600 transition">
                  {cat.name}
                </span>
                <span className="text-xs text-gray-400">{cat.label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Topsearch;
