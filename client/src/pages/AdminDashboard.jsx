import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../api/axios";
import { MdDelete } from "react-icons/md";
import { FaStore, FaUsers, FaBagShopping, FaIndianRupeeSign, FaCrown } from "react-icons/fa6";
import Restaurants from "../components/Restaurants";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";

const AdminDashboard = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [stats, setStats] = useState({
    totalRestaurants: 0,
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    activeSubscriptions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [deleteModalRestaurant, setDeleteModalRestaurant] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [restRes, statsRes] = await Promise.all([
        api.get("/admin/restaurants"),
        api.get("/admin/stats"),
      ]);
      setRestaurants(restRes.data || []);
      setStats(statsRes.data || {});
    } catch (error) {
      console.error("Error fetching admin dashboard data:", error);
      toast.error(error.response?.data?.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalRestaurant) return;

    try {
      setDeleting(true);
      const response = await api.delete(`/admin/restaurant/${deleteModalRestaurant._id}`);
      if (response.status === 200) {
        toast.success(response.data.message || "Restaurant and associated data deleted");
        setDeleteModalRestaurant(null);
        fetchDashboardData();
      }
    } catch (error) {
      console.error("Error deleting restaurant:", error);
      toast.error(error.response?.data?.message || "Failed to delete restaurant");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="p-6 md:p-8 w-full min-h-screen bg-gray-50 flex-1">
        <div className="mb-6">
          <h1 className="text-3xl font-black text-gray-900">Admin Platform Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Global management of food partners, customer subscriptions, and revenue
          </p>
        </div>

        {/* Stats KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              <FaIndianRupeeSign size={16} />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-bold uppercase">Total Revenue</p>
              <p className="text-lg font-black text-gray-900">
                Rs {stats.totalRevenue?.toLocaleString() || 0}
              </p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              <FaBagShopping size={16} />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-bold uppercase">Total Orders</p>
              <p className="text-lg font-black text-gray-900">{stats.totalOrders || 0}</p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-100 text-green-600 flex items-center justify-center font-bold">
              <FaStore size={16} />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-bold uppercase">Restaurants</p>
              <p className="text-lg font-black text-gray-900">{stats.totalRestaurants || 0}</p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
              <FaUsers size={16} />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-bold uppercase">Platform Users</p>
              <p className="text-lg font-black text-gray-900">{stats.totalUsers || 0}</p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-100 text-yellow-600 flex items-center justify-center font-bold">
              <FaCrown size={16} />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-bold uppercase">Subscriptions</p>
              <p className="text-lg font-black text-gray-900">{stats.activeSubscriptions || 0}</p>
            </div>
          </div>
        </div>

        {/* Restaurant Management Section */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
          <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Partner Restaurants</h2>
              <p className="text-xs text-gray-400">
                All registered restaurant accounts and kitchens on FoodHub
              </p>
            </div>
            <span className="text-xs font-bold bg-orange-100 text-orange-700 px-3 py-1 rounded-full">
              {restaurants.length} Registered
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100/70 text-gray-700 text-xs font-bold uppercase">
                <tr>
                  <th className="py-3 px-5 text-left">Restaurant</th>
                  <th className="py-3 px-5 text-left">Location</th>
                  <th className="py-3 px-5 text-left">Owner Email</th>
                  <th className="py-3 px-5 text-left">Created Date</th>
                  <th className="py-3 px-5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <AnimatePresence>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="text-center py-12">
                        <span className="w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full animate-spin inline-block"></span>
                      </td>
                    </tr>
                  ) : restaurants.length > 0 ? (
                    restaurants.map((restaurant, index) => (
                      <motion.tr
                        key={restaurant._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: index * 0.03 }}
                        className="hover:bg-gray-50/80 transition"
                      >
                        <td className="py-3.5 px-5 font-bold text-gray-900 flex items-center gap-2">
                          <FaStore className="text-orange-500 text-xs" />
                          {restaurant.name}
                        </td>
                        <td className="py-3.5 px-5 text-gray-600">{restaurant.location}</td>
                        <td className="py-3.5 px-5 text-gray-600 font-mono text-xs">
                          {restaurant.ownerEmail}
                        </td>
                        <td className="py-3.5 px-5 text-gray-400 text-xs">
                          {restaurant.createdAt
                            ? new Date(restaurant.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="py-3.5 px-5 text-center">
                          <button
                            onClick={() => setDeleteModalRestaurant(restaurant)}
                            className="bg-red-50 hover:bg-red-100 text-red-600 p-2 rounded-xl transition cursor-pointer"
                            title="Cascade delete restaurant"
                          >
                            <MdDelete size={17} />
                          </button>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center py-8 text-gray-400">
                        No restaurants found.
                      </td>
                    </tr>
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Restaurants fetchRestaurants={fetchDashboardData} />

      {/* Cascade Deletion Confirmation Modal */}
      <AnimatePresence>
        {deleteModalRestaurant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 text-center"
            >
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-4">
                ⚠️
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-2">
                Delete Restaurant & Cascade?
              </h3>
              <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                Are you sure you want to delete{" "}
                <strong className="text-gray-900">{deleteModalRestaurant.name}</strong>?
                <span className="block mt-2 text-xs text-red-600 font-semibold bg-red-50 p-2.5 rounded-xl border border-red-100">
                  This action is irreversible. It will also permanently remove the restaurant owner's login, all its menu dishes, and customer reviews.
                </span>
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteModalRestaurant(null)}
                  disabled={deleting}
                  className="flex-1 py-3 px-4 rounded-xl border border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                  className="flex-1 py-3 px-4 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 shadow-md shadow-red-600/25 transition cursor-pointer disabled:opacity-50"
                >
                  {deleting ? "Deleting..." : "Yes, Delete Everything"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
