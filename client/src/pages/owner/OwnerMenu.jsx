import React, { useEffect, useState } from "react";
import OwnerLayout from "../../components/OwnerLayout";
import api from "../../api/axios";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import getImageUrl from "../../utils/imageUrl";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaThLarge,
  FaList,
  FaToggleOn,
  FaToggleOff,
  FaLeaf,
  FaTimes,
  FaBan,
} from "react-icons/fa";

const CUISINES = ["Indian", "Italian", "Chinese", "Mexican", "Japanese"];
const CATEGORIES = ["Starter", "Main", "Dessert", "Beverage", "Side"];

const OwnerMenu = () => {
  const { user } = useSelector((state) => state.auth);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("cards"); // 'cards' | 'table'

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [sortBy, setSortBy] = useState("name-asc"); // 'name-asc', 'price-asc', 'price-desc'

  // Add / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null = add, obj = edit
  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formCuisine, setFormCuisine] = useState("Indian");
  const [formCategory, setFormCategory] = useState("Main");
  const [formDescription, setFormDescription] = useState("");
  const [formIsVeg, setFormIsVeg] = useState(true);
  const [formImageFile, setFormImageFile] = useState(null);
  const [formImageUrl, setFormImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete modal
  const [deleteConfirmItem, setDeleteConfirmItem] = useState(null);

  const fetchMenu = async () => {
    if (!user?.restaurantId) return;
    try {
      setLoading(true);
      const res = await api.get(`/restaurant/get-menu/${user.restaurantId}`);
      setMenu(res.data || []);
    } catch (err) {
      console.error("Error fetching restaurant menu:", err);
      toast.error("Failed to load menu items.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, [user?.restaurantId]);

  // Open Modal for Add
  const openAddModal = () => {
    setEditingItem(null);
    setFormName("");
    setFormPrice("");
    setFormCuisine("Indian");
    setFormCategory("Main");
    setFormDescription("");
    setFormIsVeg(true);
    setFormImageFile(null);
    setFormImageUrl("");
    setImagePreview("");
    setFormError("");
    setModalOpen(true);
  };

  // Open Modal for Edit
  const openEditModal = (item) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormPrice(item.price);
    setFormCuisine(item.cuisine || "Indian");
    setFormCategory(item.category || "Main");
    setFormDescription(item.description || "");
    setFormIsVeg(item.isVeg ?? true);
    setFormImageFile(null);
    setFormImageUrl(item.image?.startsWith("http") ? item.image : "");
    setImagePreview(getImageUrl(item.image));
    setFormError("");
    setModalOpen(true);
  };

  // Instant Availability Toggle
  const handleToggleAvailability = async (item) => {
    const updatedStatus = !item.isAvailable;
    // Optimistic update
    setMenu((prev) =>
      prev.map((m) => (m._id === item._id ? { ...m, isAvailable: updatedStatus } : m))
    );

    try {
      await api.patch(`/restaurant/menu/${item._id}/toggle-availability`, {
        isAvailable: updatedStatus,
      });
      toast.success(
        `'${item.name}' marked as ${updatedStatus ? "Available" : "Unavailable (Sold Out)"}`
      );
    } catch (err) {
      // Rollback
      setMenu((prev) =>
        prev.map((m) => (m._id === item._id ? { ...m, isAvailable: !updatedStatus } : m))
      );
      toast.error("Failed to update availability.");
    }
  };

  // Mark all dishes unavailable
  const handleMarkAllUnavailable = async () => {
    if (!window.confirm("Are you sure you want to mark ALL dishes as unavailable?")) return;

    try {
      await api.patch("/restaurant/menu/mark-all-unavailable");
      setMenu((prev) => prev.map((m) => ({ ...m, isAvailable: false })));
      toast.warn("All dishes have been marked unavailable.");
    } catch (err) {
      toast.error("Failed to mark all items unavailable.");
    }
  };

  // Save Dish (Create or Update)
  const handleSaveDish = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formName.trim() || !formPrice) {
      setFormError("Item name and price are required.");
      return;
    }

    setSaving(true);
    const formData = new FormData();
    formData.append("name", formName.trim());
    formData.append("price", formPrice);
    formData.append("cuisine", formCuisine);
    formData.append("category", formCategory);
    formData.append("description", formDescription.trim());
    formData.append("isVeg", formIsVeg);

    if (formImageFile) {
      formData.append("image", formImageFile);
    } else if (formImageUrl.trim()) {
      formData.append("imageUrl", formImageUrl.trim());
    }

    try {
      if (editingItem) {
        // Edit existing dish
        const res = await api.put(`/restaurant/menu/${editingItem._id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setMenu((prev) => prev.map((m) => (m._id === editingItem._id ? res.data : m)));
        toast.success(`Dish '${formName}' updated successfully!`);
      } else {
        // Add new dish
        const res = await api.post("/restaurant/add-menu", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setMenu((prev) => [res.data, ...prev]);
        toast.success(`Dish '${formName}' added to menu!`);
      }
      setModalOpen(false);
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to save menu item.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  // Delete Dish
  const handleConfirmDelete = async () => {
    if (!deleteConfirmItem) return;
    try {
      await api.delete(`/restaurant/deletemenu/${deleteConfirmItem._id}`);
      setMenu((prev) => prev.filter((m) => m._id !== deleteConfirmItem._id));
      toast.success("Dish deleted successfully.");
      setDeleteConfirmItem(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete item.");
    }
  };

  // Filtered & Sorted items
  const filteredMenu = menu
    .filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCuisine = selectedCuisine === "All" || item.cuisine === selectedCuisine;
      const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
      const matchesVeg = !vegOnly || item.isVeg === true;
      return matchesSearch && matchesCuisine && matchesCategory && matchesVeg;
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      return a.name.localeCompare(b.name);
    });

  return (
    <OwnerLayout title="Menu Management & Dish Catalog">
      {/* Action Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Dish Catalog</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage pricing, photos, recipes, and instantaneous availability for your patrons
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleMarkAllUnavailable}
            className="px-3.5 py-2.5 rounded-xl border border-red-300 text-red-600 hover:bg-red-50 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <FaBan />
            <span>Mark All Sold Out</span>
          </button>
          <button
            onClick={openAddModal}
            className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition shadow-md shadow-orange-500/20 flex items-center gap-1.5 cursor-pointer"
          >
            <FaPlus />
            <span>Add New Dish</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-200 mb-6 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400 text-xs" />
            <input
              type="text"
              placeholder="Search dishes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-1 focus:ring-orange-500 w-44"
            />
          </div>

          {/* Cuisine Filter */}
          <select
            value={selectedCuisine}
            onChange={(e) => setSelectedCuisine(e.target.value)}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:ring-1 focus:ring-orange-500"
          >
            <option value="All">All Cuisines</option>
            {CUISINES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:ring-1 focus:ring-orange-500"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Veg Only Toggle */}
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={(e) => setVegOnly(e.target.checked)}
              className="rounded text-green-600 focus:ring-green-500 w-4 h-4 cursor-pointer"
            />
            <span className="text-gray-700 font-semibold flex items-center gap-1">
              <FaLeaf className="text-green-600" /> Veg Only
            </span>
          </label>
        </div>

        <div className="flex items-center gap-3">
          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:ring-1 focus:ring-orange-500"
          >
            <option value="name-asc">Sort: Name (A-Z)</option>
            <option value="price-asc">Sort: Price (Low to High)</option>
            <option value="price-desc">Sort: Price (High to Low)</option>
          </select>

          {/* View Mode Toggle */}
          <div className="border border-gray-200 p-0.5 rounded-xl flex gap-0.5">
            <button
              onClick={() => setViewMode("cards")}
              className={`p-2 rounded-lg transition cursor-pointer ${
                viewMode === "cards" ? "bg-orange-500 text-white" : "text-gray-500 hover:text-gray-800"
              }`}
              title="Cards View"
            >
              <FaThLarge size={12} />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-2 rounded-lg transition cursor-pointer ${
                viewMode === "table" ? "bg-orange-500 text-white" : "text-gray-500 hover:text-gray-800"
              }`}
              title="Table View"
            >
              <FaList size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Menu Content Display */}
      {loading ? (
        <div className="flex justify-center items-center py-24">
          <span className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></span>
        </div>
      ) : filteredMenu.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center shadow-xs border border-gray-200">
          <p className="text-gray-500 text-base font-medium mb-3">No dishes found matching your filter criteria.</p>
          <button
            onClick={openAddModal}
            className="bg-orange-500 text-white px-5 py-2.5 rounded-xl font-bold text-xs"
          >
            Add Your First Dish
          </button>
        </div>
      ) : viewMode === "cards" ? (
        /* ================== CARDS VIEW ================== */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredMenu.map((item) => (
            <motion.div
              key={item._id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`bg-white rounded-2xl p-4 shadow-xs border transition flex flex-col justify-between ${
                item.isAvailable ? "border-gray-200 hover:shadow-md" : "border-gray-200 opacity-60 bg-gray-50"
              }`}
            >
              <div>
                <div className="relative mb-3 overflow-hidden rounded-xl h-40">
                  <img
                    src={getImageUrl(item.image)}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/assets/hamburger.png";
                    }}
                    className={`w-full h-full object-cover transition duration-300 ${
                      !item.isAvailable ? "grayscale" : ""
                    }`}
                  />
                  {!item.isAvailable && (
                    <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-full shadow-md">
                      Sold Out
                    </span>
                  )}
                  <span
                    className={`absolute bottom-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-md ${
                      item.isVeg ? "bg-green-600/90 text-white" : "bg-red-600/90 text-white"
                    }`}
                  >
                    {item.isVeg ? "Veg" : "Non-Veg"}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-start gap-1">
                    <h3 className="font-bold text-gray-900 text-sm leading-tight">{item.name}</h3>
                    <span className="font-black text-orange-600 text-base shrink-0">Rs {item.price}</span>
                  </div>
                  <p className="text-[11px] text-gray-400 font-medium">
                    {item.cuisine} • {item.category}
                  </p>
                  {item.description && (
                    <p className="text-gray-500 text-xs line-clamp-2 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Actions & Availability Toggle */}
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                {/* Instant Availability Toggle */}
                <button
                  onClick={() => handleToggleAvailability(item)}
                  className={`flex items-center gap-1.5 font-bold cursor-pointer transition ${
                    item.isAvailable ? "text-green-600" : "text-gray-400"
                  }`}
                  title="Toggle Live Availability"
                >
                  {item.isAvailable ? <FaToggleOn size={20} /> : <FaToggleOff size={20} />}
                  <span className="text-[11px]">{item.isAvailable ? "Active" : "Sold Out"}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                    title="Edit Dish"
                  >
                    <FaEdit size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteConfirmItem(item)}
                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                    title="Delete Dish"
                  >
                    <FaTrash size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        /* ================== TABLE VIEW ================== */
        <div className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden">
          <table className="min-w-full text-xs">
            <thead className="bg-gray-50 text-gray-700 border-b border-gray-200">
              <tr>
                <th className="py-3 px-4 text-left font-bold">Image</th>
                <th className="py-3 px-4 text-left font-bold">Name</th>
                <th className="py-3 px-4 text-left font-bold">Category</th>
                <th className="py-3 px-4 text-left font-bold">Cuisine</th>
                <th className="py-3 px-4 text-left font-bold">Price</th>
                <th className="py-3 px-4 text-center font-bold">Status</th>
                <th className="py-3 px-4 text-center font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredMenu.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50 transition">
                  <td className="py-2.5 px-4">
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/assets/hamburger.png";
                      }}
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                  </td>
                  <td className="py-2.5 px-4 font-bold text-gray-800">{item.name}</td>
                  <td className="py-2.5 px-4 text-gray-600">{item.category}</td>
                  <td className="py-2.5 px-4 text-gray-600">{item.cuisine}</td>
                  <td className="py-2.5 px-4 font-black text-orange-600">Rs {item.price}</td>
                  <td className="py-2.5 px-4 text-center">
                    <button
                      onClick={() => handleToggleAvailability(item)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold uppercase cursor-pointer ${
                        item.isAvailable ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.isAvailable ? "Available" : "Sold Out"}
                    </button>
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <div className="flex justify-center items-center gap-2">
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                      >
                        <FaEdit size={13} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmItem(item)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <FaTrash size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Dish Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 my-8"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {editingItem ? "Edit Menu Dish" : "Add New Dish"}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <FaTimes size={18} />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveDish} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Dish Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Paneer Butter Masala"
                    className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-1 focus:ring-orange-500 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="e.g. 260"
                    className="w-full p-2.5 border border-gray-300 rounded-xl focus:ring-1 focus:ring-orange-500 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Cuisine
                  </label>
                  <select
                    value={formCuisine}
                    onChange={(e) => setFormCuisine(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-xl text-xs bg-white"
                  >
                    {CUISINES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-xl text-xs bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows="2"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Ingredients, flavors, and allergens..."
                  className="w-full p-2.5 border border-gray-300 rounded-xl text-xs"
                ></textarea>
              </div>

              {/* Veg / Non-Veg Checkbox */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="vegCheck"
                  checked={formIsVeg}
                  onChange={(e) => setFormIsVeg(e.target.checked)}
                  className="rounded text-green-600 focus:ring-green-500 w-4 h-4"
                />
                <label htmlFor="vegCheck" className="text-gray-800 font-bold select-none cursor-pointer">
                  Vegetarian Dish
                </label>
              </div>

              {/* Photo Upload or URL */}
              <div className="border-t border-gray-100 pt-3">
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Photo: Upload File or Paste Web URL
                </label>
                <div className="space-y-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setFormImageFile(file);
                        setImagePreview(URL.createObjectURL(file));
                      }
                    }}
                    className="w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-orange-50 file:text-orange-700"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">or</span>
                    <input
                      type="url"
                      placeholder="Paste image URL (https://...)"
                      value={formImageUrl}
                      onChange={(e) => {
                        setFormImageUrl(e.target.value);
                        setImagePreview(e.target.value);
                      }}
                      className="flex-1 p-2 border border-gray-300 rounded-xl text-xs"
                    />
                  </div>
                </div>

                {imagePreview && (
                  <div className="mt-3">
                    <span className="text-[10px] text-gray-400 block mb-1">Preview:</span>
                    <img
                      src={imagePreview}
                      alt="Preview"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/assets/hamburger.png";
                      }}
                      className="w-24 h-24 object-cover rounded-xl shadow-xs border"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold shadow-md shadow-orange-500/20 cursor-pointer disabled:bg-gray-400"
                >
                  {saving ? "Saving Dish..." : editingItem ? "Update Dish" : "Add Dish"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 text-center"
          >
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-3 text-lg">
              <FaTrash />
            </div>
            <h3 className="text-base font-bold text-gray-900 mb-1">Delete Menu Item?</h3>
            <p className="text-xs text-gray-500 mb-6">
              Are you sure you want to permanently remove <strong>{deleteConfirmItem.name}</strong> from your menu?
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteConfirmItem(null)}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold border border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Keep Dish
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-xs cursor-pointer"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </OwnerLayout>
  );
};

export default OwnerMenu;
