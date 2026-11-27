import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
} from "../redux/Slice/cartSlice";
import { FaMinus, FaPlus, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import MotionWrapper from "../components/animations/MotionWrapper";
import getImageUrl from "../utils/imageUrl";

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems, totalAmount } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const [payment, setPayment] = useState({});

  useEffect(() => {
    const fetchPayment = async () => {
      if (!user?._id) return;
      try {
        const response = await api.get(`/payments/payment-details/${user._id}`);
        setPayment(response.data?.[0] || {});
      } catch (err) {
        console.error("Error fetching payment details:", err);
      }
    };
    fetchPayment();
  }, [user?._id]);

  const handlePlaceOrder = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (!payment?.paymentId) {
      toast.warn("Please choose a subscription plan first to place orders.");
      navigate("/payment");
      return;
    }
    navigate("/orderform");
  };

  return (
    <>
      <Navbar />
      <div className="container mx-auto p-4 perspective-1000 min-h-[75vh]">
        <MotionWrapper className="mb-6">
          <h2 className="text-3xl font-bold text-gray-800">Shopping Cart</h2>
        </MotionWrapper>

        {cartItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100"
          >
            <p className="text-xl text-gray-500 mb-4">Your cart is currently empty.</p>
            <button
              onClick={() => navigate("/menu")}
              className="bg-orange-500 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-orange-600 transition"
            >
              Browse Food Menu
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
            {/* Cart Table */}
            <motion.div
              initial={{ opacity: 0, x: -50, rotateY: 20 }}
              animate={{ opacity: 1, x: 0, rotateY: 0 }}
              transition={{ duration: 0.8 }}
              className="overflow-x-auto rounded-xl shadow-lg border border-gray-100"
            >
              <table className="min-w-full bg-white rounded-xl">
                <thead>
                  <tr className="bg-orange-500 text-white text-left text-sm font-semibold">
                    <th className="p-4">Image</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Price</th>
                    <th className="p-4 text-center">Quantity</th>
                    <th className="p-4">Total</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <AnimatePresence>
                    {cartItems.map((item) => (
                      <motion.tr
                        key={item._id}
                        className="text-center hover:bg-gray-50 transition"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        layout
                      >
                        <td className="p-3">
                          <img
                            src={getImageUrl(item.image)}
                            alt={item.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = "/assets/hamburger.png";
                            }}
                            className="w-16 h-16 object-cover rounded-lg shadow-sm mx-auto"
                          />
                        </td>
                        <td className="p-3 font-semibold text-gray-800 text-left">{item.name}</td>
                        <td className="p-3 text-gray-600 font-medium">Rs {item.price}</td>
                        <td className="p-3">
                          <div className="flex justify-center items-center gap-2">
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              className="bg-red-500 text-white p-1.5 rounded-lg shadow cursor-pointer hover:bg-red-600"
                              onClick={() => dispatch(decreaseQuantity(item._id))}
                            >
                              <FaMinus size={12} />
                            </motion.button>
                            <span className="text-base font-bold text-gray-800 min-w-[1.5rem]">
                              {item.quantity}
                            </span>
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              className="bg-green-500 text-white p-1.5 rounded-lg shadow cursor-pointer hover:bg-green-600"
                              onClick={() => dispatch(increaseQuantity(item._id))}
                            >
                              <FaPlus size={12} />
                            </motion.button>
                          </div>
                        </td>
                        <td className="p-3 font-bold text-orange-600">
                          Rs {item.price * item.quantity}
                        </td>
                        <td className="p-3">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="bg-red-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow mx-auto cursor-pointer text-xs font-semibold hover:bg-red-700"
                            onClick={() => dispatch(removeFromCart(item._id))}
                          >
                            <FaTrash size={12} /> Remove
                          </motion.button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </motion.div>

            {/* Price & Place Order Section */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="bg-white p-6 rounded-2xl shadow-xl h-fit sticky top-24 border border-gray-100"
            >
              <h3 className="text-2xl font-bold mb-4 border-b pb-3 text-gray-800">
                Order Summary
              </h3>
              <div className="space-y-3 mb-6 text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-gray-800">Rs {totalAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery:</span>
                  <span className="text-green-600 font-semibold">FREE</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-xl font-black text-gray-900">
                  <span>Total Amount:</span>
                  <span className="text-orange-500">Rs {totalAmount}</span>
                </div>
              </div>

              {user ? (
                <motion.button
                  whileHover={{ scale: 1.02, boxShadow: "0px 5px 15px rgba(249, 115, 22, 0.4)" }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full bg-orange-500 text-white p-3.5 rounded-xl font-bold uppercase tracking-wider shadow-lg hover:bg-orange-600 transition cursor-pointer"
                  onClick={handlePlaceOrder}
                >
                  Proceed to Checkout
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full bg-orange-500 text-white p-3.5 rounded-xl font-bold uppercase tracking-wider shadow-lg hover:bg-orange-600 transition cursor-pointer"
                  onClick={() => navigate("/login")}
                >
                  Login to Checkout
                </motion.button>
              )}
            </motion.div>
          </div>
        )}
      </div>
    </>
  );
};

export default Cart;
