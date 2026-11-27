import React, { useState } from "react";
import api from "../api/axios";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { FaKey } from "react-icons/fa";

const Restaurants = ({ fetchRestaurants }) => {
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    ownerEmail: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const generatePassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
    let pwd = "";
    for (let i = 0; i < 12; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData((prev) => ({ ...prev, password: pwd }));
    toast.info("Generated a secure password");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("/admin/add-restaurant", formData);

      if (response.status === 201) {
        toast.success("Restaurant added successfully!");
        setCreatedCredentials(response.data.credentials);
        fetchRestaurants();
        setFormData({ name: "", location: "", ownerEmail: "", password: "" });
      }
    } catch (error) {
      toast.error("Error adding restaurant: " + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="p-6 w-full max-w-md bg-white border-l border-gray-100"
    >
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Add New Restaurant</h2>

      {createdCredentials && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-sm">
          <p className="font-bold text-green-800 mb-1">✅ Restaurant Account Created!</p>
          <p className="text-gray-700"><strong>Email:</strong> {createdCredentials.email}</p>
          <p className="text-gray-700"><strong>Password:</strong> {createdCredentials.password}</p>
          <button
            onClick={() => {
              navigator.clipboard.writeText(`Email: ${createdCredentials.email}\nPassword: ${createdCredentials.password}`);
              toast.success("Credentials copied to clipboard!");
            }}
            className="mt-2 text-xs bg-green-600 text-white px-2.5 py-1 rounded hover:bg-green-700 transition"
          >
            Copy Credentials
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
            Restaurant Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full p-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
            Location
          </label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            required
            className="w-full p-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
            Owner Email
          </label>
          <input
            type="email"
            name="ownerEmail"
            value={formData.ownerEmail}
            onChange={handleChange}
            required
            className="w-full p-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-semibold text-gray-600 uppercase">
              Initial Password
            </label>
            <button
              type="button"
              onClick={generatePassword}
              className="text-xs text-orange-500 hover:text-orange-600 flex items-center gap-1 font-semibold cursor-pointer"
            >
              <FaKey size={10} /> Generate
            </button>
          </div>
          <input
            type="text"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            className="w-full p-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
          />
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={loading}
          className="w-full bg-orange-500 text-white py-3 px-4 rounded-xl font-bold cursor-pointer hover:bg-orange-600 transition shadow disabled:bg-gray-400"
        >
          {loading ? "Adding..." : "Add Restaurant"}
        </motion.button>
      </form>
    </motion.div>
  );
};

export default Restaurants;
