import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useSelector } from "react-redux";
import api from "../api/axios";

const UserDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [payment, setPayment] = useState({});
  const [timeLeft, setTimeLeft] = useState("");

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

  useEffect(() => {
    if (payment?.expiryDate) {
      const expiry = new Date(payment.expiryDate).getTime();

      const updateCountdown = () => {
        const now = new Date().getTime();
        const timeDiff = expiry - now;

        if (timeDiff <= 0) {
          setTimeLeft("Subscription Expired");
          return;
        }

        const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

        setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
      };

      updateCountdown();
      const interval = setInterval(updateCountdown, 1000);
      return () => clearInterval(interval);
    }
  }, [payment?.expiryDate]);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gray-100">
      <div>
        <Navbar />
        <div className="container mx-auto p-6 flex flex-col md:flex-row gap-8">
          <div className="bg-white shadow-md rounded-2xl p-6 flex flex-col items-center text-center w-full md:w-80 border border-gray-100">
            <div className="w-24 h-24 rounded-full bg-orange-100 text-orange-500 font-bold text-3xl flex items-center justify-center mb-4">
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </div>
            <h1 className="font-bold text-2xl text-gray-800">Hi, {user?.name || "User"}!</h1>
            <p className="text-gray-500 text-sm mt-1">{user?.email}</p>
            <span className="mt-3 px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-xs font-semibold uppercase">
              {user?.role || "Customer"}
            </span>
          </div>

          <div className="bg-white shadow-md rounded-2xl p-8 flex-1 border border-gray-100 flex flex-col justify-center">
            <h2 className="text-2xl text-orange-500 font-bold mb-4">Your Subscription Plan</h2>
            {payment?.planType ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-gray-600 font-medium">Active Plan:</span>
                  <span className="text-xl font-bold text-gray-800 bg-orange-50 text-orange-600 px-3 py-1 rounded-lg">
                    {payment.planType} (₹{payment.amount})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-gray-600 font-medium">Validity:</span>
                  <span className="text-xl text-red-500 font-bold">
                    {timeLeft || "Active"}
                  </span>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-gray-500 mb-4">No active meal subscription found.</p>
                <a
                  href="/payment"
                  className="inline-block bg-orange-500 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-orange-600 transition"
                >
                  View Subscription Plans
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default UserDashboard;
