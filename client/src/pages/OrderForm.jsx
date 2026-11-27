import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import api from "../api/axios";
import { clearCart } from "../redux/Slice/cartSlice";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { motion } from "framer-motion";

const OrderForm = () => {
  const { cartItems, totalAmount } = useSelector((state) => state.cart);
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleOrder = async (e) => {
    e.preventDefault();

    if (!address.trim() || address.trim().length < 5) {
      toast.error("Please enter a valid delivery address (min. 5 characters)!");
      return;
    }

    if (!cartItems.length) {
      toast.error("Your cart is empty!");
      navigate("/menu");
      return;
    }

    const restaurantId = cartItems[0]?.restaurantId?._id || cartItems[0]?.restaurantId;
    if (!restaurantId) {
      toast.error("Invalid restaurant data for cart items.");
      return;
    }

    const orderData = {
      restaurantId,
      items: cartItems.map((item) => ({
        menuItemId: item._id,
        quantity: item.quantity,
      })),
      address: address.trim(),
    };

    setLoading(true);

    try {
      await api.post("/orders/place-order", orderData);
      toast.success("Order placed successfully!");
      dispatch(clearCart());
      navigate("/orders");
    } catch (error) {
      console.error("Order Error:", error);
      const msg = error.response?.data?.message || "Failed to place order. Please try again.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container mx-auto p-6 flex justify-center items-center min-h-[75vh]">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white shadow-xl p-8 rounded-2xl max-w-lg w-full border border-gray-100"
        >
          <h2 className="text-2xl font-bold mb-2 text-gray-800">Confirm Your Order</h2>
          <p className="text-sm text-gray-500 mb-6">Review your order details and specify delivery destination</p>

          {/* Items Summary */}
          <div className="mb-6 bg-orange-50/60 p-4 rounded-xl border border-orange-100 space-y-2">
            <h3 className="text-xs font-bold text-orange-800 uppercase tracking-wider mb-2">Order Summary</h3>
            {cartItems.map((item) => (
              <div key={item._id} className="flex justify-between text-sm text-gray-700">
                <span>{item.name} × {item.quantity}</span>
                <span className="font-semibold">Rs {item.price * item.quantity}</span>
              </div>
            ))}
            <div className="border-t border-orange-200/60 pt-2 flex justify-between font-bold text-base text-gray-900 mt-2">
              <span>Total Payable:</span>
              <span className="text-orange-600">Rs {totalAmount}</span>
            </div>
          </div>

          <form onSubmit={handleOrder} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                Complete Delivery Address
              </label>
              <textarea
                className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all bg-gray-50 text-gray-800 text-sm"
                rows="3"
                placeholder="House / Flat No., Street, Landmark, City, Pincode"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                minLength={5}
              ></textarea>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 text-white p-3.5 rounded-xl font-bold hover:bg-orange-600 transition shadow-md disabled:bg-gray-400 cursor-pointer flex justify-center items-center gap-2 text-base"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Placing Order...
                </>
              ) : (
                `Confirm & Place Order (Rs ${totalAmount})`
              )}
            </motion.button>
          </form>
        </motion.div>
      </div>
    </>
  );
};

export default OrderForm;
