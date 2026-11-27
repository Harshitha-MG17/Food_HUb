import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/Slice/authSlice";
import { motion } from "framer-motion";
import {
  FaChartPie,
  FaClipboardList,
  FaUtensils,
  FaStar,
  FaStore,
  FaUsers,
  FaSignOutAlt,
} from "react-icons/fa";

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    const isOwner = user?.role === "restaurant";
    const isAdmin = user?.role === "admin";
    dispatch(logout());
    if (isOwner) {
      navigate("/owner/login");
    } else if (isAdmin) {
      navigate("/admin/login");
    } else {
      navigate("/login");
    }
  };

  const ownerNavItems = [
    { label: "Overview", path: "/owner/dashboard", icon: FaChartPie },
    { label: "Live Orders", path: "/owner/orders", icon: FaClipboardList },
    { label: "Menu Catalog", path: "/owner/menu", icon: FaUtensils },
    { label: "Reviews", path: "/owner/reviews", icon: FaStar },
    { label: "Settings", path: "/owner/profile", icon: FaStore },
  ];

  const adminNavItems = [
    { label: "Restaurants", path: "/admin/dashboard", icon: FaStore },
    { label: "User Directory", path: "/admin/users", icon: FaUsers },
  ];

  const navItems = user?.role === "admin" ? adminNavItems : ownerNavItems;

  return (
    <motion.aside
      initial={{ x: -260 }}
      animate={{ x: 0 }}
      transition={{ type: "spring", stiffness: 100 }}
      className="w-64 min-h-screen bg-gray-900 text-white p-5 flex flex-col justify-between shrink-0 shadow-2xl border-r border-gray-800"
    >
      <div>
        {/* Brand Header */}
        <div className="mb-8">
          <Link to="/" className="text-2xl font-black text-orange-500 tracking-tight flex items-center gap-1.5">
            FoodHub
            <span className="text-xs px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-orange-500/20 text-orange-400 border border-orange-500/30">
              {user?.role === "admin" ? "Admin" : "Partner"}
            </span>
          </Link>
          <p className="text-xs text-gray-400 mt-2 truncate font-medium">
            {user?.name || "Dashboard"}
          </p>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
                    : "text-gray-400 hover:text-white hover:bg-gray-800"
                }`}
              >
                <Icon className={isActive ? "text-white" : "text-gray-400"} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout Action */}
      <div className="pt-6 border-t border-gray-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white px-4 py-2.5 rounded-xl font-semibold transition duration-200 text-sm cursor-pointer border border-red-800/40 hover:border-red-600"
        >
          <FaSignOutAlt />
          <span>Sign Out</span>
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
