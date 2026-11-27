import React, { useEffect, useState } from "react";
import OwnerLayout from "../../components/OwnerLayout";
import api from "../../api/axios";
import { useSelector } from "react-redux";
import { useSocket } from "../../context/SocketContext";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaThLarge,
  FaList,
  FaCheckCircle,
  FaBan,
  FaClock,
  FaMotorcycle,
  FaSearch,
  FaArrowRight,
} from "react-icons/fa";

const KANBAN_COLUMNS = [
  { id: "New", title: "New Orders", statuses: ["Pending", "Paid"], color: "border-amber-400 bg-amber-50/50" },
  { id: "Accepted", title: "Accepted", statuses: ["Accepted"], color: "border-blue-400 bg-blue-50/50" },
  { id: "Preparing", title: "Preparing", statuses: ["Preparing"], color: "border-purple-400 bg-purple-50/50" },
  { id: "Out for delivery", title: "Out for Delivery", statuses: ["Out for delivery"], color: "border-cyan-400 bg-cyan-50/50" },
  { id: "Delivered", title: "Delivered", statuses: ["Delivered"], color: "border-emerald-400 bg-emerald-50/50" },
  { id: "Cancelled", title: "Cancelled", statuses: ["Cancelled"], color: "border-red-400 bg-red-50/50" },
];

const NEXT_STAGE_MAP = {
  Pending: { next: "Accepted", label: "Accept Order" },
  Paid: { next: "Accepted", label: "Accept Order" },
  Accepted: { next: "Preparing", label: "Start Cooking" },
  Preparing: { next: "Out for delivery", label: "Dispatch Driver" },
  "Out for delivery": { next: "Delivered", label: "Mark Delivered" },
};

const OwnerOrders = () => {
  const { user } = useSelector((state) => state.auth);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("kanban"); // 'kanban' | 'table'
  const [searchTerm, setSearchTerm] = useState("");
  const [tableStatusFilter, setTableStatusFilter] = useState("All");

  // Cancel Modal state
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Time ticker to update timeAgo dynamically
  const [, setTimeTick] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setTimeTick(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const socket = useSocket();

  const fetchOrders = async () => {
    if (!user?.restaurantId) return;
    try {
      setLoading(true);
      const res = await api.get(`/orders/orderrestaurant/${user.restaurantId}`);
      setOrders(res.data || []);
    } catch (err) {
      console.error("Error fetching orders:", err);
      toast.error("Failed to load restaurant orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user?.restaurantId]);

  // Listen for live new orders via Socket.IO
  useEffect(() => {
    if (!socket) return;

    const handleNewOrder = (newOrder) => {
      console.log("⚡ [OwnerOrders] Socket order:new received:", newOrder);
      // Format order matching restaurant structure
      const formatted = {
        _id: newOrder._id,
        orderId: newOrder._id,
        customerName: newOrder.customerId?.name || "Customer",
        customerEmail: newOrder.customerId?.email || "",
        items: (newOrder.items || []).map((item) => ({
          menuItemId: item.menuItemId?._id,
          itemName: item.menuItemId?.name || "Dish",
          price: item.menuItemId?.price || 0,
          quantity: item.quantity,
          image: item.menuItemId?.image,
        })),
        address: newOrder.address,
        totalPrice: newOrder.totalPrice,
        status: newOrder.status,
        createdAt: newOrder.createdAt || new Date().toISOString(),
        updatedAt: newOrder.updatedAt || new Date().toISOString(),
      };

      setOrders((prev) => [formatted, ...prev.filter((o) => (o._id || o.orderId) !== formatted._id)]);
    };

    socket.on("order:new", handleNewOrder);
    return () => {
      socket.off("order:new", handleNewOrder);
    };
  }, [socket]);

  // Handle advancing status optimistically
  const handleAdvanceStatus = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    const originalOrders = [...orders];

    // Optimistic UI update
    setOrders((prev) =>
      prev.map((o) =>
        (o._id === orderId || o.orderId === orderId) ? { ...o, status: newStatus } : o
      )
    );

    try {
      await api.put(`/orders/update-status/${orderId}`, { status: newStatus });
      toast.success(`Order moved to '${newStatus}'`);
    } catch (err) {
      console.error("Status update error:", err);
      setOrders(originalOrders); // Rollback
      toast.error(err.response?.data?.message || "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  // Handle Reject/Cancel
  const handleConfirmCancel = async () => {
    if (!cancelModalOrder) return;
    const orderId = cancelModalOrder._id || cancelModalOrder.orderId;
    setUpdatingId(orderId);
    const originalOrders = [...orders];

    setOrders((prev) =>
      prev.map((o) =>
        (o._id === orderId || o.orderId === orderId)
          ? { ...o, status: "Cancelled", cancellationReason: cancelReason }
          : o
      )
    );

    try {
      await api.put(`/orders/update-status/${orderId}`, {
        status: "Cancelled",
        reason: cancelReason || "Declined by kitchen",
      });
      toast.warn("Order cancelled.");
      setCancelModalOrder(null);
      setCancelReason("");
    } catch (err) {
      setOrders(originalOrders);
      toast.error(err.response?.data?.message || "Failed to cancel order");
    } finally {
      setUpdatingId(null);
    }
  };

  const getTimeElapsed = (dateString) => {
    if (!dateString) return "Just now";
    const elapsedMins = Math.floor((Date.now() - new Date(dateString).getTime()) / 60000);
    if (elapsedMins < 1) return "Just now";
    if (elapsedMins < 60) return `${elapsedMins}m ago`;
    const hours = Math.floor(elapsedMins / 60);
    return `${hours}h ${elapsedMins % 60}m ago`;
  };

  // Filtered orders for table & search
  const filteredOrders = orders.filter((o) => {
    const id = String(o.orderId || o._id).toLowerCase();
    const customer = (o.customerName || "").toLowerCase();
    const matchesSearch = id.includes(searchTerm.toLowerCase()) || customer.includes(searchTerm.toLowerCase());
    const matchesStatus = tableStatusFilter === "All" || o.status === tableStatusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <OwnerLayout title="Live Orders Dispatcher & Kanban">
      {/* Control Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Order Tickets</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Real-time pipeline • {orders.filter((o) => o.status !== "Delivered" && o.status !== "Cancelled").length} active tickets in kitchen
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400 text-xs" />
            <input
              type="text"
              placeholder="Search by customer or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-orange-500 w-48 sm:w-60"
            />
          </div>

          {/* View Mode Toggle */}
          <div className="bg-white border border-gray-200 p-1 rounded-xl flex gap-1 shadow-xs">
            <button
              onClick={() => setViewMode("kanban")}
              className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
                viewMode === "kanban"
                  ? "bg-orange-500 text-white shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <FaThLarge size={12} />
              <span>Kanban</span>
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
                viewMode === "table"
                  ? "bg-orange-500 text-white shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <FaList size={12} />
              <span>Table</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-24">
          <span className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></span>
        </div>
      ) : viewMode === "kanban" ? (
        /* ================== KANBAN BOARD VIEW ================== */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-start">
          {KANBAN_COLUMNS.map((column) => {
            const columnOrders = orders.filter((o) => column.statuses.includes(o.status));

            return (
              <div
                key={column.id}
                className="bg-gray-50/80 rounded-2xl border border-gray-200 flex flex-col min-h-[500px]"
              >
                {/* Column Header */}
                <div className={`p-3.5 border-b border-gray-200 flex justify-between items-center rounded-t-2xl ${column.color}`}>
                  <span className="font-bold text-xs text-gray-800 tracking-wide uppercase">
                    {column.title}
                  </span>
                  <span className="w-5 h-5 rounded-full bg-white text-gray-700 font-black text-[11px] flex items-center justify-center shadow-xs">
                    {columnOrders.length}
                  </span>
                </div>

                {/* Cards Container */}
                <div className="p-2.5 space-y-3 flex-1 overflow-y-auto max-h-[720px]">
                  {columnOrders.length > 0 ? (
                    columnOrders.map((order) => {
                      const id = order.orderId || order._id;
                      const nextStage = NEXT_STAGE_MAP[order.status];
                      const isUpdating = updatingId === id;

                      return (
                        <motion.div
                          key={id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="bg-white rounded-xl p-3.5 shadow-xs border border-gray-200/90 hover:shadow-md transition space-y-2.5 text-xs"
                        >
                          {/* Card Header */}
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="font-bold text-gray-900 block text-sm">
                                {order.customerName}
                              </span>
                              <span className="font-mono text-[10px] text-gray-400">
                                #{String(id).slice(-5)}
                              </span>
                            </div>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-400 bg-gray-50 px-2 py-0.5 rounded-md">
                              <FaClock size={9} />
                              {getTimeElapsed(order.createdAt)}
                            </span>
                          </div>

                          {/* Items List */}
                          <div className="bg-gray-50/80 p-2 rounded-lg border border-gray-100 space-y-1">
                            {order.items?.map((item, idx) => (
                              <div key={idx} className="flex justify-between text-gray-700 text-[11px]">
                                <span className="font-medium truncate max-w-[120px]">
                                  {item.itemName}
                                </span>
                                <span className="font-bold text-gray-900">×{item.quantity}</span>
                              </div>
                            ))}
                          </div>

                          {/* Address & Price */}
                          <div className="flex justify-between items-center pt-1 border-t border-gray-100">
                            <span className="text-[10px] text-gray-500 truncate max-w-[110px]" title={order.address}>
                              📍 {order.address}
                            </span>
                            <span className="font-black text-gray-900 text-sm">
                              Rs {order.totalPrice}
                            </span>
                          </div>

                          {/* Actions */}
                          {nextStage && (
                            <div className="pt-1 flex gap-2">
                              <button
                                onClick={() => handleAdvanceStatus(id, nextStage.next)}
                                disabled={isUpdating}
                                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-1.5 px-2 rounded-lg text-[11px] transition shadow-xs flex items-center justify-center gap-1 cursor-pointer disabled:bg-gray-400"
                              >
                                {isUpdating ? (
                                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                ) : (
                                  <>
                                    <span>{nextStage.label}</span>
                                    <FaArrowRight size={8} />
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => setCancelModalOrder(order)}
                                disabled={isUpdating}
                                className="px-2 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-[11px] font-bold cursor-pointer transition"
                                title="Reject / Cancel Order"
                              >
                                ✕
                              </button>
                            </div>
                          )}

                          {order.status === "Delivered" && (
                            <div className="text-center text-emerald-600 font-bold text-[11px] py-1 bg-emerald-50 rounded-lg">
                              ✓ Completed
                            </div>
                          )}

                          {order.status === "Cancelled" && (
                            <div className="text-center text-red-600 font-semibold text-[10px] py-1 bg-red-50 rounded-lg">
                              Cancelled: {order.cancellationReason || "No reason"}
                            </div>
                          )}
                        </motion.div>
                      );
                    })
                  ) : (
                    <div className="text-center py-12 text-gray-400 text-xs italic">
                      Empty
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ================== TABLE VIEW ================== */
        <div className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden">
          {/* Status filter chip row */}
          <div className="p-4 border-b border-gray-100 flex gap-2 flex-wrap text-xs">
            {["All", "Pending", "Accepted", "Preparing", "Out for delivery", "Delivered", "Cancelled"].map((st) => (
              <button
                key={st}
                onClick={() => setTableStatusFilter(st)}
                className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                  tableStatusFilter === st
                    ? "bg-orange-500 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead className="bg-gray-50 text-gray-700 border-b border-gray-200">
                <tr>
                  <th className="py-3 px-4 text-left font-bold">Order ID</th>
                  <th className="py-3 px-4 text-left font-bold">Customer</th>
                  <th className="py-3 px-4 text-left font-bold">Items</th>
                  <th className="py-3 px-4 text-left font-bold">Amount</th>
                  <th className="py-3 px-4 text-left font-bold">Address</th>
                  <th className="py-3 px-4 text-left font-bold">Status</th>
                  <th className="py-3 px-4 text-center font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => {
                    const id = order.orderId || order._id;
                    const nextStage = NEXT_STAGE_MAP[order.status];

                    return (
                      <tr key={id} className="hover:bg-gray-50 transition">
                        <td className="py-3 px-4 font-mono text-gray-500">#{String(id).slice(-6)}</td>
                        <td className="py-3 px-4 font-bold text-gray-800">{order.customerName}</td>
                        <td className="py-3 px-4">
                          {order.items?.map((it, idx) => (
                            <span key={idx} className="block text-gray-600">
                              {it.itemName} ×{it.quantity}
                            </span>
                          ))}
                        </td>
                        <td className="py-3 px-4 font-black text-gray-900">Rs {order.totalPrice}</td>
                        <td className="py-3 px-4 text-gray-500 max-w-xs truncate">{order.address}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                              order.status === "Delivered"
                                ? "bg-green-100 text-green-700"
                                : order.status === "Cancelled"
                                ? "bg-red-100 text-red-700"
                                : "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {nextStage ? (
                            <button
                              onClick={() => handleAdvanceStatus(id, nextStage.next)}
                              className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-1 px-3 rounded-lg text-xs cursor-pointer shadow-xs"
                            >
                              {nextStage.label}
                            </button>
                          ) : (
                            <span className="text-gray-400 font-semibold">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-gray-400">
                      No matching orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {cancelModalOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-100"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-2">Cancel / Reject Ticket</h3>
            <p className="text-xs text-gray-500 mb-4">
              Specify the reason for rejecting Order #{String(cancelModalOrder._id || cancelModalOrder.orderId).slice(-5)}:
            </p>
            <textarea
              className="w-full p-2.5 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-red-500 focus:outline-none mb-4"
              rows="3"
              placeholder="e.g. Out of ingredients, Kitchen capacity reached..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
            ></textarea>
            <div className="flex gap-2">
              <button
                onClick={() => setCancelModalOrder(null)}
                className="flex-1 py-2 rounded-xl text-xs font-bold border border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={handleConfirmCancel}
                className="flex-1 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-xs cursor-pointer"
              >
                Confirm Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </OwnerLayout>
  );
};

export default OwnerOrders;
