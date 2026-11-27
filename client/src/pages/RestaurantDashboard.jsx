import React, { useState } from "react";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";
import ResturantMenu from "../components/ResturantMenu";
import { motion } from "framer-motion";
import { toast } from "react-toastify";

const RestaurantDashboard = () => {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [image, setImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !price || !cuisine || !image) {
      toast.error("All fields (including dish image) are required.");
      return;
    }

    setIsProcessing(true);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("price", price);
    formData.append("cuisine", cuisine);
    formData.append("image", image);

    try {
      await api.post("/restaurant/add-menu", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Menu item added successfully!");
      setName("");
      setPrice("");
      setCuisine("");
      setImage(null);
      // Reload page or trigger refresh
      window.location.reload();
    } catch (error) {
      toast.error(error.response?.data?.message || "Error adding menu item.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex flex-col md:flex-row w-full gap-6 p-6 bg-gray-100 min-h-screen">
        {/* Form Container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col w-full md:w-1/3 bg-white p-6 shadow-md rounded-2xl h-fit border border-gray-100"
        >
          <h3 className="text-xl font-bold mb-4 text-gray-800">Add Menu Item</h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                Item Name
              </label>
              <input
                type="text"
                placeholder="e.g. Butter Chicken"
                value={name}
                className="w-full p-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                Price (Rs)
              </label>
              <input
                type="number"
                placeholder="e.g. 250"
                value={price}
                className="w-full p-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                onChange={(e) => setPrice(e.target.value)}
                required
                min="1"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                Cuisine
              </label>
              <select
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="w-full p-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm bg-white"
                required
              >
                <option value="">Select Cuisine</option>
                <option value="Indian">Indian</option>
                <option value="Italian">Italian</option>
                <option value="Chinese">Chinese</option>
                <option value="Mexican">Mexican</option>
                <option value="Japanese">Japanese</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                Dish Photo
              </label>
              <input
                type="file"
                id="image-upload"
                accept="image/*"
                className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100 cursor-pointer"
                onChange={handleFileChange}
                required
              />
              {image && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3">
                  <img
                    src={URL.createObjectURL(image)}
                    alt="Uploaded preview"
                    className="h-28 w-28 object-cover rounded-xl shadow-sm border"
                  />
                </motion.div>
              )}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isProcessing}
              type="submit"
              className="w-full bg-orange-500 text-white p-3 rounded-xl font-bold cursor-pointer hover:bg-orange-600 transition shadow-md disabled:bg-gray-400 mt-2"
            >
              {isProcessing ? "Adding Item..." : "Add Menu Item"}
            </motion.button>
          </form>
        </motion.div>

        {/* Table Container */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex-1"
        >
          <ResturantMenu />
        </motion.div>
      </div>
    </div>
  );
};

export default RestaurantDashboard;
