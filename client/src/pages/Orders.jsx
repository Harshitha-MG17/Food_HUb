import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useSocket } from "../context/SocketContext";
import { addToCart, replaceCartAndAdd } from "../redux/Slice/cartSlice";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import {
  FaCheck,
  FaClock,
  FaUtensils,
  FaMotorcycle,
  FaHouse,
  FaStar,
  FaRotateRight,
  FaXmark,
  FaBan,
} from "react-icons/fa6";
import getImageUrl from "../utils/imageUrl";

const ORDER_STEPS = [
  { key: "Pending", label: "Placed", icon: FaClock },
  { key: "Accepted", label: "Accepted", icon: FaCheck },
  { key: "Preparing", label: "Preparing", icon: FaUtensils },
  { key: "Out for delivery", label: "On the Way", icon: FaMotorcycle },
  { key: "Delivered", label: "Delivered", icon: FaHouse },
];

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all"); // 'all', 'active', 'delivered'
  const [reviewModalOrder, setReviewModalOrder] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Cart conflict modal for reordering
  const [conflictModalData, setConflictModalData] = useState(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const socket = useSocket();
  const user = useSelector((state) => state.auth.user);
  const cart = useSelector((state) => state.cart.cartItems);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    fetchOrders();
  }, [user, navigate]);

  // Live Socket.IO listener for real-time status updates
  useEffect(() => {
    if (!socket || !user?._id) return;

    socket.emit("join:customer", user._id);

    const handleStatusUpdate = (data) => {
      setOrders((prev) =>
        prev.map((ord) =>
          ord._id === data.orderId
            ? { ...ord, status: data.status, updatedAt: data.updatedAt }
            : ord
        )
      );
      toast.info(`Order update: status changed to "${data.status}"`);
    };

    socket.on("order:statusUpdate", handleStatusUpdate);

    return () => {
      socket.off("order:statusUpdate", handleStatusUpdate);
    };
  }, [socket, user?._id]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get("/orders/my-orders");
      setOrders(response.data || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStepIndex = (status) => {
    if (status === "Cancelled") return -1;
    const index = ORDER_STEPS.findIndex((s) => s.key.toLowerCase() === status?.toLowerCase());
    return index >= 0 ? index : 0;
  };

  // Reorder feature
  const handleReorder = (order) => {
    const validItems = order.items?.filter((it) => it.menuItemId) || [];
    if (!validItems.length) {
      toast.error("Items from this order are no longer available.");
      return;
    }

    const restId = order.restaurantId?._id || order.restaurantId;
    const currentCartRestId = cart[0]?.restaurantId?._id || cart[0]?.restaurantId;

    if (cart.length > 0 && currentCartRestId && restId && currentCartRestId.toString() !== restId.toString()) {
      setConflictModalData({
        order,
        validItems,
        currentRestName: cart[0]?.restaurantId?.name || "another restaurant",
        newRestName: order.restaurantId?.name || "this restaurant",
      });
      return;
    }

    // Add all items into cart
    validItems.forEach((it) => {
      dispatch(
        addToCart({
          _id: it.menuItemId._id,
          name: it.menuItemId.name,
          price: it.menuItemId.price,
          image: it.menuItemId.image,
          restaurantId: restId,
          quantity: it.quantity || 1,
        })
      );
    });

    toast.success("Items reordered into cart!");
    navigate("/cart");
  };

  const handleConfirmReplaceCartReorder = () => {
    if (!conflictModalData) return;
    const { validItems, order } = conflictModalData;
    const restId = order.restaurantId?._id || order.restaurantId;

    // Replace first item, add subsequent
    validItems.forEach((it, idx) => {
      const itemPayload = {
        _id: it.menuItemId._id,
        name: it.menuItemId.name,
        price: it.menuItemId.price,
        image: it.menuItemId.image,
        restaurantId: restId,
        quantity: it.quantity || 1,
      };
      if (idx === 0) {
        dispatch(replaceCartAndAdd(itemPayload));
      } else {
        dispatch(addToCart(itemPayload));
      }
    });

    setConflictModalData(null);
    navigate("/cart");
  };

  // Submit Review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewModalOrder) return;

    try {
      setSubmittingReview(true);
      const restaurantId = reviewModalOrder.restaurantId?._id || reviewModalOrder.restaurantId;

      await api.post("/reviews/add-review", {
        customername: user.name || "Customer",
        rating: reviewRating,
        comment: reviewComment.trim(),
        restaurantId,
      });

      toast.success("Thank you for your rating!");
      setReviewModalOrder(null);
      setReviewComment("");
      setReviewRating(5);
    } catch (err) {
      console.error("Error submitting review:", err);
      toast.error(err.response?.data?.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (activeTab === "active") return o.status !== "Delivered" && o.status !== "Cancelled";
    if (activeTab === "delivered") return o.status === "Delivered";
    return true;
  });

  return (
    <>
      <Navbar />
      <div className="container mx-auto p-4 md:p-6 min-h-[80vh] max-w-5xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-black text-gray-900">My Orders</h1>
            <p className="text-sm text-gray-500 mt-1">
              Track live food deliveries and view your past order history
            </p>
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl self-start sm:self-auto">
            {[
              { id: "all", label: "All Orders" },
              { id: "active", label: "Active 🚀" },
              { id: "delivered", label: "Completed" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <span className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></span>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100 max-w-md mx-auto">
            <div className="w-16 h-16 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mx-auto text-2xl mb-4">
              🥡
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-1">No orders found</h3>
            <p className="text-sm text-gray-400 mb-6">
              {activeTab === "active"
                ? "You have no active orders in progress."
                : "You haven't placed any orders yet."}
            </p>
            <button
              onClick={() => navigate("/menu")}
              className="bg-orange-500 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-orange-600 shadow-md shadow-orange-500/20 transition cursor-pointer"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order, index) => {
              const currentStepIdx = getStepIndex(order.status);
              const isCancelled = order.status === "Cancelled";
              const isDelivered = order.status === "Delivered";

              return (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-3xl border border-gray-200/80 shadow-sm overflow-hidden"
                >
                  {/* Order Top Bar */}
                  <div className="p-5 md:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gray-50/50">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-gray-900">
                          {order.restaurantId?.name || "Restaurant"}
                        </h3>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                            isDelivered
                              ? "bg-green-100 text-green-700"
                              : isCancelled
                              ? "bg-red-100 text-red-700"
                              : "bg-orange-100 text-orange-700 animate-pulse"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        Order #{order._id?.slice(-8).toUpperCase()} •{" "}
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {isDelivered && (
                        <button
                          onClick={() => setReviewModalOrder(order)}
                          className="px-3 py-1.5 bg-yellow-50 hover:bg-yellow-100 text-yellow-700 border border-yellow-200 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <FaStar size={11} /> Rate Order
                        </button>
                      )}
                      <button
                        onClick={() => handleReorder(order)}
                        className="px-3.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <FaRotateRight size={11} /> Reorder
                      </button>
                    </div>
                  </div>

                  {/* Live Tracker Stepper (Only for active / non-cancelled orders) */}
                  {!isCancelled ? (
                    <div className="px-6 py-6 bg-white border-b border-gray-100">
                      <div className="relative">
                        {/* Connecting Line */}
                        <div className="absolute top-5 left-5 right-5 h-1 bg-gray-200 -z-0">
                          <div
                            className="h-full bg-orange-500 transition-all duration-500"
                            style={{
                              width: `${(Math.max(0, currentStepIdx) / (ORDER_STEPS.length - 1)) * 100}%`,
                            }}
                          ></div>
                        </div>

                        {/* Step Nodes */}
                        <div className="relative z-10 flex justify-between items-center">
                          {ORDER_STEPS.map((step, idx) => {
                            const StepIcon = step.icon;
                            const isDone = currentStepIdx > idx;
                            const isCurrent = currentStepIdx === idx;

                            return (
                              <div key={step.key} className="flex flex-col items-center">
                                <div
                                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                                    isDone
                                      ? "bg-green-500 text-white shadow-md shadow-green-500/20"
                                      : isCurrent
                                      ? "bg-orange-500 text-white ring-4 ring-orange-200 shadow-md shadow-orange-500/30 scale-110"
                                      : "bg-white border-2 border-gray-200 text-gray-400"
                                  }`}
                                >
                                  {isDone ? <FaCheck size={13} /> : <StepIcon size={13} />}
                                </div>
                                <span
                                  className={`text-[11px] mt-2 font-bold whitespace-nowrap ${
                                    isCurrent
                                      ? "text-orange-600"
                                      : isDone
                                      ? "text-green-700"
                                      : "text-gray-400"
                                  }`}
                                >
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Cancelled Notice */
                    <div className="p-4 bg-red-50 border-b border-red-100 flex items-center gap-3 text-red-700">
                      <FaBan size={18} className="shrink-0" />
                      <div>
                        <p className="text-xs font-bold">This order was cancelled.</p>
                        {order.cancellationReason && (
                          <p className="text-xs text-red-600 mt-0.5">
                            Reason: {order.cancellationReason}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Order Details & Items */}
                  <div className="p-5 md:p-6 grid grid-cols-1 md:grid-cols-[1.8fr_1fr] gap-6">
                    <div>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                        Items Ordered
                      </h4>
                      <div className="space-y-3">
                        {order.items?.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-sm py-1 border-b border-gray-50 last:border-0"
                          >
                            <div className="flex items-center gap-3">
                              {item.menuItemId?.image && (
                                <img
                                  src={getImageUrl(item.menuItemId.image)}
                                  alt={item.menuItemId.name}
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = "/assets/hamburger.png";
                                  }}
                                  className="w-10 h-10 rounded-lg object-cover bg-gray-100"
                                />
                              )}
                              <div>
                                <p className="font-semibold text-gray-800">
                                  {item.menuItemId?.name || "Dish Item"}
                                </p>
                                <p className="text-xs text-gray-400">
                                  Qty: {item.quantity} × Rs {item.menuItemId?.price || 0}
                                </p>
                              </div>
                            </div>
                            <span className="font-bold text-gray-800">
                              Rs {(item.menuItemId?.price || 0) * item.quantity}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Summary & Destination */}
                    <div className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                          Delivery Destination
                        </h4>
                        <p className="text-xs text-gray-700 leading-relaxed bg-white p-2.5 rounded-xl border border-gray-100">
                          📍 {order.address || "Address on file"}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-gray-200/60 flex items-center justify-between">
                        <span className="text-sm font-bold text-gray-700">Total Paid:</span>
                        <span className="text-xl font-black text-orange-600">
                          Rs {order.totalPrice}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Rate Order Review Modal */}
      <AnimatePresence>
        {reviewModalOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100"
            >
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-xl font-black text-gray-900">Rate Your Order</h3>
                  <p className="text-xs text-gray-500">
                    {reviewModalOrder.restaurantId?.name || "Restaurant"}
                  </p>
                </div>
                <button
                  onClick={() => setReviewModalOrder(null)}
                  className="text-gray-400 hover:text-gray-600 text-sm p-1.5 rounded-full cursor-pointer"
                >
                  <FaXmark size={14} />
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="space-y-4">
                {/* Star Picker */}
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase">
                    Your Rating
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className={`text-2xl transition cursor-pointer ${
                          star <= reviewRating ? "text-yellow-400 scale-110" : "text-gray-200"
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comment Input */}
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase">
                    Your Feedback
                  </label>
                  <textarea
                    rows={4}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="How was the food flavor, quality, and delivery speed?"
                    className="w-full p-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 bg-gray-50"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setReviewModalOrder(null)}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-50 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="flex-1 py-2.5 rounded-xl bg-orange-500 text-white font-bold text-xs hover:bg-orange-600 shadow-md shadow-orange-500/20 transition cursor-pointer disabled:opacity-50"
                  >
                    {submittingReview ? "Submitting..." : "Submit Review"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Cart Conflict Modal on Reorder */}
      <AnimatePresence>
        {conflictModalData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 text-center"
            >
              <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-4">
                🏪
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-2">Replace Items in Cart?</h3>
              <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                Your cart currently contains dishes from{" "}
                <strong className="text-gray-900">{conflictModalData.currentRestName}</strong>.
                Reordering will clear your current cart and add dishes from{" "}
                <strong className="text-orange-600">{conflictModalData.newRestName}</strong>. Proceed?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConflictModalData(null)}
                  className="flex-1 py-3 px-4 rounded-xl border border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-50 transition cursor-pointer"
                >
                  Keep Cart
                </button>
                <button
                  onClick={handleConfirmReplaceCartReorder}
                  className="flex-1 py-3 px-4 rounded-xl bg-orange-500 text-white font-bold text-sm hover:bg-orange-600 shadow-md shadow-orange-500/25 transition cursor-pointer"
                >
                  Yes, Replace & Reorder
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </>
  );
};

export default Orders;
