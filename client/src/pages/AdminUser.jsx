import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { MdDelete } from "react-icons/md";
import { FaUserShield, FaUser, FaStore } from "react-icons/fa6";
import Sidebar from "../components/Sidebar";
import api from "../api/axios";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";

const AdminUser = () => {
  const { user: currentUser } = useSelector((state) => state.auth);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalUser, setDeleteModalUser] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [roleFilter, setRoleFilter] = useState("all");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/users");
      setUsers(response.data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error(error.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalUser) return;

    if (deleteModalUser._id === currentUser?._id) {
      toast.error("You cannot delete your own admin account.");
      setDeleteModalUser(null);
      return;
    }

    try {
      setDeleting(true);
      const response = await api.delete(`/admin/user/${deleteModalUser._id}`);
      if (response.status === 200) {
        toast.success("User deleted successfully");
        setDeleteModalUser(null);
        fetchUsers();
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error(error.response?.data?.message || "Failed to delete user");
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((u) => {
    if (roleFilter === "all") return true;
    return u.role === roleFilter;
  });

  return (
    <div className="flex">
      <Sidebar />
      <div className="w-full p-6 md:p-8 min-h-screen bg-gray-50 flex-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-black text-gray-900">User Management</h1>
            <p className="text-sm text-gray-500 mt-1">
              View and manage customer, restaurant partner, and administrator accounts
            </p>
          </div>

          {/* Role Filter Tabs */}
          <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl self-start sm:self-auto">
            {[
              { id: "all", label: "All Users" },
              { id: "customer", label: "Customers" },
              { id: "restaurant", label: "Restaurant Owners" },
              { id: "admin", label: "Admins" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setRoleFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  roleFilter === tab.id
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* User Table */}
        <div className="overflow-x-auto shadow-sm rounded-2xl border border-gray-100 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100/70 text-gray-700 text-xs font-bold uppercase">
              <tr>
                <th className="py-3 px-5 text-left">Name</th>
                <th className="py-3 px-5 text-left">Email</th>
                <th className="py-3 px-5 text-left">Role</th>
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
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map((user, index) => {
                    const isSelf = user._id === currentUser?._id;

                    return (
                      <motion.tr
                        key={user._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: index * 0.02 }}
                        className="hover:bg-gray-50/80 transition"
                      >
                        <td className="py-3.5 px-5 font-bold text-gray-900 flex items-center gap-2">
                          {user.role === "admin" ? (
                            <FaUserShield className="text-purple-600" />
                          ) : user.role === "restaurant" ? (
                            <FaStore className="text-orange-500" />
                          ) : (
                            <FaUser className="text-gray-400" />
                          )}
                          {user.name}
                          {isSelf && (
                            <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-bold ml-1">
                              You
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-gray-600 font-mono text-xs">{user.email}</td>
                        <td className="py-3.5 px-5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                              user.role === "admin"
                                ? "bg-purple-100 text-purple-700"
                                : user.role === "restaurant"
                                ? "bg-orange-100 text-orange-700"
                                : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-gray-400 text-xs">
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
                        </td>
                        <td className="py-3.5 px-5 text-center">
                          {user.role !== "admin" ? (
                            <button
                              onClick={() => setDeleteModalUser(user)}
                              className="bg-red-50 hover:bg-red-100 text-red-600 p-2 rounded-xl transition cursor-pointer"
                              title="Delete user"
                            >
                              <MdDelete size={17} />
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400 font-semibold italic">Protected</span>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-gray-400">
                      No users found.
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete User Modal */}
      <AnimatePresence>
        {deleteModalUser && (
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
              <h3 className="text-xl font-black text-gray-900 mb-2">Delete User Account?</h3>
              <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                Are you sure you want to remove <strong className="text-gray-900">{deleteModalUser.name}</strong> ({deleteModalUser.email})? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteModalUser(null)}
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
                  {deleting ? "Deleting..." : "Yes, Delete User"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminUser;
