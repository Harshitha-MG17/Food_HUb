import React, { useEffect, useState } from "react";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import { toast } from "react-toastify";

const ResturantOrders = () => {
  const { user } = useSelector((state) => state.auth);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  useEffect(() => {
    if (!user?.restaurantId) return;
    fetchOrders();
  }, [user?.restaurantId]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get(`/orders/orderrestaurant/${user.restaurantId}`);
      setOrders(response.data || []);
    } catch (err) {
      console.error("❌ Error fetching restaurant orders:", err);
      setError("Failed to fetch orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    if (!orderId) {
      console.error("❌ Order ID is undefined");
      return;
    }

    try {
      setUpdatingOrderId(orderId);

      await api.put(`/orders/update-status/${orderId}`, { status: newStatus });

      toast.success(`Order status updated to ${newStatus}`);
      // Fix: Compare both order._id and order.orderId
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          (order._id === orderId || order.orderId === orderId)
            ? { ...order, status: newStatus }
            : order
        )
      );
    } catch (err) {
      console.error("❌ Error updating order status:", err);
      const msg = err.response?.data?.message || "Failed to update order status.";
      toast.error(msg);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="p-6 w-full min-h-screen bg-gray-50">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">Restaurant Orders</h2>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <span className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></span>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-200">{error}</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
            <p className="text-xl text-gray-500">No orders found for this restaurant.</p>
          </div>
        ) : (
          <div className="overflow-x-auto shadow-md rounded-xl border border-gray-100 bg-white">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="py-3 px-4 text-left font-semibold">Order ID</th>
                  <th className="py-3 px-4 text-left font-semibold">Customer</th>
                  <th className="py-3 px-4 text-left font-semibold">Items</th>
                  <th className="py-3 px-4 text-left font-semibold">Total</th>
                  <th className="py-3 px-4 text-left font-semibold">Address</th>
                  <th className="py-3 px-4 text-left font-semibold">Status</th>
                  <th className="py-3 px-4 text-left font-semibold">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order, index) => {
                  const id = order.orderId || order._id;
                  const isUpdating = updatingOrderId === id;

                  return (
                    <motion.tr
                      key={id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gray-50 transition"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-gray-500">
                        {String(id).slice(-6)}
                      </td>
                      <td className="py-3 px-4 font-semibold text-gray-800">
                        {order.customerName}
                      </td>
                      <td className="py-3 px-4">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="text-gray-700 text-xs">
                            {item.itemName} × {item.quantity}
                          </div>
                        ))}
                      </td>
                      <td className="py-3 px-4 font-bold text-orange-600">
                        Rs {order.totalPrice}
                      </td>
                      <td className="py-3 px-4 text-gray-600 max-w-xs truncate text-xs">
                        {order.address}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                            order.status === "Delivered"
                              ? "bg-green-100 text-green-700"
                              : order.status === "Cancelled"
                              ? "bg-red-100 text-red-700"
                              : order.status === "Preparing" || order.status === "Out for delivery"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <select
                            className="border border-gray-300 px-2 py-1.5 rounded-lg text-xs font-medium focus:ring-1 focus:ring-orange-500 bg-white"
                            value={order.status}
                            onChange={(e) => handleStatusChange(id, e.target.value)}
                            disabled={isUpdating}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Accepted">Accepted</option>
                            <option value="Preparing">Preparing</option>
                            <option value="Out for delivery">Out for delivery</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                          {isUpdating && (
                            <span className="w-3.5 h-3.5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></span>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResturantOrders;
