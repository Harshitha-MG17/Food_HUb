import React, { useEffect, useState } from "react";
import OwnerLayout from "../../components/OwnerLayout";
import api from "../../api/axios";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  FaShoppingBag,
  FaRupeeSign,
  FaClock,
  FaReceipt,
  FaStar,
  FaArrowUp,
} from "react-icons/fa";

const STATUS_COLORS = {
  Pending: "#F59E0B",
  Paid: "#10B981",
  Accepted: "#3B82F6",
  Preparing: "#8B5CF6",
  "Out for delivery": "#06B6D4",
  Delivered: "#10B981",
  Cancelled: "#EF4444",
};

const OwnerDashboard = () => {
  const [range, setRange] = useState("7d");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/restaurant/owner/stats?range=${range}`);
      setStats(res.data);
    } catch (err) {
      console.error("Error fetching owner stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [range]);

  const kpis = stats?.kpis || {
    ordersToday: 0,
    revenueToday: 0,
    pendingOrders: 0,
    avgOrderValue: 0,
    avgRating: 4.5,
  };

  return (
    <OwnerLayout title="Performance Overview & Analytics">
      {/* Date Range Selector */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">
            Dashboard Overview
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Real-time analytics and financial breakdown for your restaurant
          </p>
        </div>

        <div className="inline-flex bg-white p-1 rounded-xl shadow-xs border border-gray-200 text-xs font-semibold">
          {[
            { label: "Today", value: "today" },
            { label: "Last 7 Days", value: "7d" },
            { label: "Last 30 Days", value: "30d" },
          ].map((item) => (
            <button
              key={item.value}
              onClick={() => setRange(item.value)}
              className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                range === item.value
                  ? "bg-orange-500 text-white shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {/* Orders Today */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 flex flex-col justify-between"
        >
          <div className="flex justify-between items-center text-gray-500 text-xs font-bold uppercase tracking-wider">
            <span>Orders Today</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <FaShoppingBag />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-gray-900">
              {loading ? "..." : kpis.ordersToday}
            </span>
            <span className="text-xs text-green-600 font-bold ml-2 inline-flex items-center gap-0.5">
              <FaArrowUp size={9} /> Live
            </span>
          </div>
        </motion.div>

        {/* Revenue Today */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 flex flex-col justify-between"
        >
          <div className="flex justify-between items-center text-gray-500 text-xs font-bold uppercase tracking-wider">
            <span>Revenue Today</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <FaRupeeSign />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-gray-900">
              ₹{loading ? "..." : kpis.revenueToday}
            </span>
            <span className="text-xs text-gray-400 font-medium ml-2">Net</span>
          </div>
        </motion.div>

        {/* Pending Orders */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 flex flex-col justify-between"
        >
          <div className="flex justify-between items-center text-gray-500 text-xs font-bold uppercase tracking-wider">
            <span>Pending Orders</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <FaClock />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-amber-600">
              {loading ? "..." : kpis.pendingOrders}
            </span>
            <span className="text-xs text-amber-600 font-semibold ml-2">Kitchen Active</span>
          </div>
        </motion.div>

        {/* Average Order Value */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 flex flex-col justify-between"
        >
          <div className="flex justify-between items-center text-gray-500 text-xs font-bold uppercase tracking-wider">
            <span>Avg Order Value</span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
              <FaReceipt />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-gray-900">
              ₹{loading ? "..." : kpis.avgOrderValue}
            </span>
            <span className="text-xs text-gray-400 font-medium ml-2">Per ticket</span>
          </div>
        </motion.div>

        {/* Average Rating */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-5 rounded-2xl shadow-xs border border-gray-100 flex flex-col justify-between"
        >
          <div className="flex justify-between items-center text-gray-500 text-xs font-bold uppercase tracking-wider">
            <span>Customer Rating</span>
            <div className="p-2 bg-orange-50 text-orange-500 rounded-xl">
              <FaStar />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-3xl font-black text-gray-900">
              {loading ? "..." : kpis.avgRating}
            </span>
            <span className="text-xs text-gray-400 font-bold">/ 5.0</span>
          </div>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue Over Time Area Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-xs border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Revenue Trend</h3>
              <p className="text-xs text-gray-500">Gross revenue generated across the selected range</p>
            </div>
          </div>
          <div className="h-72 w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <span className="w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full animate-spin"></span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats?.revenueOverTime || []}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F97316" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#F97316" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#9CA3AF" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#9CA3AF" tickFormatter={(v) => `₹${v}`} />
                  <Tooltip
                    formatter={(val) => [`₹${val}`, "Revenue"]}
                    contentStyle={{ borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "12px" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#F97316"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Orders by Status Donut Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-xs border border-gray-100 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Orders by Status</h3>
            <p className="text-xs text-gray-500">Distribution of historical order states</p>
          </div>
          <div className="h-60 w-full my-auto">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <span className="w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full animate-spin"></span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.ordersByStatus || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {(stats?.ordersByStatus || []).map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={STATUS_COLORS[entry.name] || "#6B7280"}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: "10px", fontSize: "12px" }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: Top-Selling Dishes & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top-Selling Dishes */}
        <div className="bg-white p-6 rounded-2xl shadow-xs border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-1">Top-Selling Dishes</h3>
          <p className="text-xs text-gray-500 mb-4">Ranked by total units prepared</p>

          <div className="space-y-3">
            {loading ? (
              <p className="text-xs text-gray-400 py-6 text-center">Loading dishes...</p>
            ) : stats?.topSellingItems?.length > 0 ? (
              stats.topSellingItems.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition border border-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-600 font-bold text-xs flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-gray-800">{item.name}</h4>
                      <span className="text-xs text-gray-400">{item.count} orders fulfilled</span>
                    </div>
                  </div>
                  <span className="font-bold text-sm text-gray-900">₹{item.revenue}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400 py-6 text-center">No orders recorded yet.</p>
            )}
          </div>
        </div>

        {/* Recent Orders List */}
        <div className="bg-white p-6 rounded-2xl shadow-xs border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-1">Recent Activity</h3>
          <p className="text-xs text-gray-500 mb-4">Latest incoming customer orders</p>

          <div className="space-y-2.5">
            {loading ? (
              <p className="text-xs text-gray-400 py-6 text-center">Loading activity...</p>
            ) : stats?.recentOrders?.length > 0 ? (
              stats.recentOrders.map((order) => (
                <div
                  key={order.orderId}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition border border-gray-50 text-xs"
                >
                  <div>
                    <span className="font-bold text-gray-800 block text-sm">
                      {order.customerName}
                    </span>
                    <span className="text-gray-400">
                      #{String(order.orderId).slice(-5)} • {order.itemsCount} items
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-gray-900 block text-sm">
                      ₹{order.totalPrice}
                    </span>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        order.status === "Delivered"
                          ? "bg-green-100 text-green-700"
                          : order.status === "Cancelled"
                          ? "bg-red-100 text-red-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400 py-6 text-center">No recent orders.</p>
            )}
          </div>
        </div>
      </div>
    </OwnerLayout>
  );
};

export default OwnerDashboard;
