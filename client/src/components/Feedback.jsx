import React, { useEffect, useState } from "react";
import api from "../api/axios";
import { FaStar } from "react-icons/fa6";
import { motion } from "framer-motion";
import MotionWrapper from "./animations/MotionWrapper";
import { tiltHover } from "../utils/animationVariants";

const Feedback = () => {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    const getReviews = async () => {
      try {
        const response = await api.get("/reviews/restaurant-reviews");
        setReviews(response.data || []);
      } catch (err) {
        console.error("Error fetching reviews:", err);
      }
    };
    getReviews();
  }, []);

  return (
    <div className="text-white bg-[#0e1317] w-full min-h-screen py-16 flex items-center justify-center flex-col gap-10 relative overflow-hidden">
      <motion.img
        animate={{ y: [0, -20, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
        src="/assets/tomato.webp"
        alt="tomato"
        className="absolute left-0 top-10 w-24 opacity-80"
      />
      <motion.img
        animate={{ y: [0, -20, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut", delay: 1 }}
        src="/assets/hamburger.png"
        alt="hamburger"
        className="absolute right-0 bottom-5 w-28 opacity-80"
      />
      <MotionWrapper className="text-center z-10 px-4">
        <h4 className="uppercase text-orange-500 font-semibold tracking-wider">
          Customer Feedback
        </h4>
        <h1 className="text-3xl font-bold mt-2">
          What our happy customers say about FoodHub
        </h1>
      </MotionWrapper>

      <MotionWrapper
        variant="container"
        className="flex flex-wrap items-center justify-center px-6 gap-6 z-10 perspective-1000 max-w-6xl"
      >
        {reviews.length > 0 ? (
          reviews.slice(0, 6).map((review) => (
            <MotionWrapper
              key={review._id}
              className="bg-white rounded-2xl p-6 w-80 text-black shadow-xl transform-style-3d border border-gray-100"
            >
              <motion.div variants={tiltHover} whileHover="hover" whileTap="tap" className="h-full flex flex-col justify-between">
                <p className="text-gray-700 italic text-sm leading-relaxed">
                  "{review.comment}"
                </p>
                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-sm">
                    {review.customername}
                  </span>
                  <div className="flex text-amber-400 items-center gap-1 text-sm font-semibold">
                    <FaStar />
                    <span className="text-gray-700">{review.rating}</span>
                  </div>
                </div>
              </motion.div>
            </MotionWrapper>
          ))
        ) : (
          <p className="text-gray-400">Reviews will appear here.</p>
        )}
      </MotionWrapper>
    </div>
  );
};

export default Feedback;
