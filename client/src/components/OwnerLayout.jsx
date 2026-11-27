import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import api from "../api/axios";
import { useSocket } from "../context/SocketContext";
import { toast } from "react-toastify";
import { FaBars, FaTimes, FaBell, FaStore } from "react-icons/fa";

const OwnerLayout = ({ children, title = "Restaurant Portal" }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [restaurantName, setRestaurantName] = useState("");
  const [notificationsCount, setNotificationsCount] = useState(0);
  const [toggleLoading, setToggleLoading] = useState(false);

  const socket = useSocket();

  // Fetch initial restaurant info
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/restaurant/owner/profile");
        setIsOpen(res.data.isOpen ?? true);
        setRestaurantName(res.data.name || "Restaurant Console");
      } catch (err) {
        console.error("Error fetching restaurant profile:", err);
      }
    };
    fetchProfile();
  }, []);

  // Listen for real-time incoming orders via Socket.IO
  useEffect(() => {
    if (!socket) return;

    const handleNewOrder = (order) => {
      console.log("⚡ [Socket] New live order received:", order);
      setNotificationsCount((prev) => prev + 1);

      // Play audio chime using browser Web Audio API
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15); // A5
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      } catch (e) {
        // AudioContext silent fallback
      }

      toast.info(
        `🔔 New Order #${String(order._id).slice(-4)} placed by ${
          order.customerId?.name || "Customer"
        } (Rs ${order.totalPrice})`,
        { autoClose: 6000 }
      );
    };

    socket.on("order:new", handleNewOrder);

    return () => {
      socket.off("order:new", handleNewOrder);
    };
  }, [socket]);

  const handleToggleOpenStatus = async () => {
    setToggleLoading(true);
    const nextStatus = !isOpen;
    setIsOpen(nextStatus); // Optimistic UI update

    try {
      const res = await api.patch("/restaurant/owner/toggle-status", {
        isOpen: nextStatus,
      });
      toast.success(res.data.message || `Restaurant marked as ${nextStatus ? "Open" : "Closed"}`);
    } catch (err) {
      setIsOpen(!nextStatus); // Rollback on error
      toast.error("Failed to update operating status.");
    } finally {
      setToggleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Mobile Drawer Backdrop & Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          ></div>
          <div className="relative z-10 w-72 bg-gray-900 h-full flex flex-col">
            <div className="p-4 flex justify-between items-center border-b border-gray-800 text-white">
              <span className="font-bold text-orange-500 text-lg">Menu</span>
              <button onClick={() => setMobileMenuOpen(false)} className="text-gray-400 p-2">
                <FaTimes size={20} />
              </button>
            </div>
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden text-gray-700 p-2 rounded-lg hover:bg-gray-100"
              aria-label="Open navigation menu"
            >
              <FaBars size={20} />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-orange-100 text-orange-600 rounded-xl">
                <FaStore size={18} />
              </div>
              <div>
                <h1 className="text-base md:text-lg font-bold text-gray-900 leading-tight">
                  {restaurantName || "Restaurant Console"}
                </h1>
                <p className="text-xs text-gray-500 hidden sm:block">{title}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Open / Closed Toggle */}
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-full text-xs font-semibold">
              <span className="text-gray-600 hidden sm:inline">Store Status:</span>
              <button
                onClick={handleToggleOpenStatus}
                disabled={toggleLoading}
                className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isOpen ? "bg-green-500" : "bg-gray-400"
                }`}
                role="switch"
                aria-checked={isOpen}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    isOpen ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
              <span
                className={`font-bold uppercase tracking-wider text-[11px] ${
                  isOpen ? "text-green-600" : "text-gray-500"
                }`}
              >
                {isOpen ? "Open" : "Closed"}
              </span>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotificationsCount(0)}
                className="p-2 text-gray-600 hover:text-orange-500 hover:bg-orange-50 rounded-xl transition cursor-pointer relative"
                title="Live Notifications"
                aria-label="Notifications"
              >
                <FaBell size={18} />
                {notificationsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                    {notificationsCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Child Page Content */}
        <main className="p-4 md:p-8 flex-1 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
};

export default OwnerLayout;
