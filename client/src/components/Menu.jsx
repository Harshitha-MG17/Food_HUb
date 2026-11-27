import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, increaseQuantity, decreaseQuantity } from "../redux/Slice/cartSlice";
import { tiltHover } from "../utils/animationVariants";
import api from "../api/axios";
import { Link } from "react-router-dom";
import { IoCartOutline } from "react-icons/io5";
import { FaMinus, FaPlus } from "react-icons/fa6";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import MotionWrapper from "./animations/MotionWrapper";
import getImageUrl from "../utils/imageUrl";

const Menu = () => {
  const [menu, setMenu] = useState([]);
  const [userPlan, setUserPlan] = useState("");
  const [orderCount, setOrderCount] = useState(0);
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart.cartItems);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    getUserPlan();
    getAllMenu();
  }, [user?._id]);

  const getUserPlan = async () => {
    if (!user?._id) return;
    try {
      const response = await api.get(`/payments/payment-details/${user._id}`);
      setUserPlan(response.data?.[0]?.planType || "Basic");
    } catch (error) {
      console.error("Error fetching user plan:", error);
    }
  };

  const getAllMenu = async () => {
    try {
      const response = await api.get("/restaurant/menu");
      setMenu(response.data || []);
    } catch (error) {
      console.error("Error fetching menu:", error);
    }
  };

  useEffect(() => {
    const totalMeals = cart.reduce((total, item) => total + item.quantity, 0);
    setOrderCount(totalMeals);
  }, [cart]);

  const mealLimit = userPlan === "Basic" ? 3 : userPlan === "Standard" ? 6 : Infinity;

  const handleAddToCart = (item) => {
    if (orderCount >= mealLimit) {
      toast.error(`Meal limit reached! (${mealLimit} meals max)`, { position: "top-right" });
      return;
    }
    dispatch(addToCart(item));
  };

  const handleIncrement = (itemId) => {
    if (orderCount >= mealLimit) {
      toast.error(`Cannot order more than ${mealLimit} meals!`, { position: "top-right" });
      return;
    }
    dispatch(increaseQuantity(itemId));
  };

  const handleDecrement = (itemId) => {
    dispatch(decreaseQuantity(itemId));
  };

  return (
    <div className="container mx-auto p-4 py-12">
      <MotionWrapper>
        <h2 className="text-5xl font-bold mb-4 text-center">
          <span className="text-orange-500">Our</span> Menu
        </h2>
        {user && userPlan && (
          <p className="text-base font-semibold mb-6 text-center text-gray-600">
            Plan: <span className="text-orange-500">{userPlan}</span> | Meals in Cart: {orderCount}/{mealLimit}
          </p>
        )}
      </MotionWrapper>

      <MotionWrapper variant="container" className="flex flex-wrap gap-6 items-center justify-center perspective-1000">
        {menu.slice(0, 6).map((item) => (
          <MotionWrapper key={item._id} className="bg-white border border-gray-100 shadow-lg rounded-2xl p-4 w-64 transform-style-3d hover:shadow-xl transition">
            <motion.div
              variants={tiltHover}
              whileHover="hover"
              whileTap="tap"
              className="relative z-10"
            >
              <img
                src={getImageUrl(item.image)}
                alt={item.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/assets/hamburger.png";
                }}
                className="w-full h-44 object-cover rounded-xl mb-4 shadow-sm"
              />
            </motion.div>
            <div className="flex items-center justify-between">
              <div className="text-gray-900">
                <h3 className="text-lg font-bold truncate max-w-[140px]">{item.name}</h3>
                <p className="text-xs text-gray-500 font-medium">{item.cuisine}</p>
                <p className="text-lg font-black text-orange-600 mt-1">Rs {item.price}</p>
              </div>
              <div className="flex flex-col items-center justify-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                  className={`rounded-xl p-2 text-lg cursor-pointer shadow-md text-white transition-all ${
                    orderCount >= mealLimit ? "bg-gray-400" : "bg-orange-500 hover:bg-orange-600"
                  }`}
                  onClick={() => handleAddToCart(item)}
                  disabled={orderCount >= mealLimit}
                  aria-label="Add to cart"
                >
                  <IoCartOutline />
                </motion.button>
                <div className="flex items-center gap-1.5">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    className="cursor-pointer bg-red-500 rounded-full p-1 shadow text-white hover:bg-red-600"
                    onClick={() => handleDecrement(item._id)}
                    aria-label="Decrease quantity"
                  >
                    <FaMinus size={10} />
                  </motion.button>
                  <p className="text-gray-900 font-bold text-sm min-w-[1rem] text-center">
                    {cart.find((cartItem) => cartItem._id === item._id)?.quantity || 0}
                  </p>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    className={`cursor-pointer rounded-full p-1 shadow text-white ${
                      orderCount >= mealLimit ? "bg-gray-400" : "bg-green-500 hover:bg-green-600"
                    }`}
                    onClick={() => handleIncrement(item._id)}
                    disabled={orderCount >= mealLimit}
                    aria-label="Increase quantity"
                  >
                    <FaPlus size={10} />
                  </motion.button>
                </div>
              </div>
            </div>
          </MotionWrapper>
        ))}
      </MotionWrapper>

      <div className="mt-8 text-center">
        <Link
          to="/menu"
          className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-full shadow-md hover:shadow-orange-500/30 transition-all text-base"
        >
          View Full Menu →
        </Link>
      </div>
    </div>
  );
};

export default Menu;
