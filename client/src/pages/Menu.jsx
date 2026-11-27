import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  addToCart,
  replaceCartAndAdd,
  increaseQuantity,
  decreaseQuantity,
} from "../redux/Slice/cartSlice";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { FaMinus, FaPlus, FaStar, FaClock, FaXmark, FaMagnifyingGlass, FaStore } from "react-icons/fa6";
import { toast } from "react-toastify";
import Footer from "../components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import MotionWrapper from "../components/animations/MotionWrapper";
import getImageUrl from "../utils/imageUrl";

const ITEMS_PER_PAGE = 12;

const Menu = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [menu, setMenu] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [userPlan, setUserPlan] = useState("");
  const [orderCount, setOrderCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [selectedCuisine, setSelectedCuisine] = useState(searchParams.get("cuisine") || "");
  const [selectedRestaurant, setSelectedRestaurant] = useState(searchParams.get("restaurant") || "");
  const [vegFilter, setVegFilter] = useState("all"); // 'all', 'veg', 'non-veg'

  // Modals
  const [detailItem, setDetailItem] = useState(null);
  const [detailQty, setDetailQty] = useState(1);
  const [conflictModalData, setConflictModalData] = useState(null); // { item, quantity }

  const cart = useSelector((state) => state.cart.cartItems);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  // Sync state if URL query params change
  useEffect(() => {
    const q = searchParams.get("search");
    if (q !== null && q !== searchTerm) setSearchTerm(q);
    const c = searchParams.get("cuisine");
    if (c !== null && c !== selectedCuisine) setSelectedCuisine(c);
    const r = searchParams.get("restaurant");
    if (r !== null && r !== selectedRestaurant) setSelectedRestaurant(r);
  }, [searchParams]);

  useEffect(() => {
    getUserPlan();
    fetchInitialData();
  }, [user?._id]);

  const getUserPlan = async () => {
    if (!user?._id) return;
    try {
      const response = await api.get(`/payments/payment-details/${user._id}`);
      setUserPlan(response.data?.[0]?.planType || "Basic");
    } catch (error) {
      console.error("Error fetching user plan:", error);
    }
  };

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [menuRes, restRes] = await Promise.all([
        api.get("/restaurant/menu"),
        api.get("/restaurant/all").catch(() => ({ data: [] })),
      ]);
      setMenu(menuRes.data || []);
      setRestaurants(restRes.data || []);
    } catch (error) {
      console.error("Error fetching menu data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const totalMeals = cart.reduce((total, item) => total + item.quantity, 0);
    setOrderCount(totalMeals);
  }, [cart]);

  const mealLimit = userPlan === "Basic" ? 3 : userPlan === "Standard" ? 6 : Infinity;

  // Filtered menu calculation
  const filteredMenu = useMemo(() => {
    return menu.filter((item) => {
      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const nameMatch = item.name?.toLowerCase().includes(query);
        const descMatch = item.description?.toLowerCase().includes(query);
        const cuisineMatch = item.cuisine?.toLowerCase().includes(query);
        if (!nameMatch && !descMatch && !cuisineMatch) return false;
      }

      // Cuisine filter
      if (selectedCuisine && selectedCuisine !== "All") {
        if (item.cuisine?.toLowerCase() !== selectedCuisine.toLowerCase()) return false;
      }

      // Restaurant filter
      if (selectedRestaurant) {
        const restId = item.restaurantId?._id || item.restaurantId;
        if (restId?.toString() !== selectedRestaurant.toString()) return false;
      }

      // Veg filter
      if (vegFilter === "veg" && !item.isVeg) return false;
      if (vegFilter === "non-veg" && item.isVeg) return false;

      return true;
    });
  }, [menu, searchTerm, selectedCuisine, selectedRestaurant, vegFilter]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCuisine, selectedRestaurant, vegFilter]);

  // Handle Single-Restaurant Enforced Cart Addition
  const handleAddToCartWithGuard = (item, quantity = 1) => {
    if (item.isAvailable === false) {
      toast.error("This item is currently sold out!");
      return;
    }

    if (orderCount + quantity > mealLimit) {
      toast.error(`Meal limit reached! (${mealLimit} meals max)`, { position: "top-right" });
      return;
    }

    // Single-restaurant check
    if (cart.length > 0) {
      const cartRestId = cart[0]?.restaurantId?._id || cart[0]?.restaurantId;
      const itemRestId = item?.restaurantId?._id || item?.restaurantId;

      if (cartRestId && itemRestId && cartRestId.toString() !== itemRestId.toString()) {
        const currentRestName = cart[0]?.restaurantId?.name || "another restaurant";
        const newRestName = item?.restaurantId?.name || "this restaurant";
        setConflictModalData({
          item,
          quantity,
          currentRestName,
          newRestName,
        });
        return;
      }
    }

    dispatch(addToCart({ ...item, quantity }));
  };

  const handleConfirmReplaceCart = () => {
    if (!conflictModalData) return;
    dispatch(replaceCartAndAdd({
      ...conflictModalData.item,
      quantity: conflictModalData.quantity,
    }));
    setConflictModalData(null);
  };

  const handleIncrement = (item) => {
    handleAddToCartWithGuard(item, 1);
  };

  const handleDecrement = (item) => {
    dispatch(decreaseQuantity(item._id));
  };

  // Pagination calculation
  const totalPages = Math.ceil(filteredMenu.length / ITEMS_PER_PAGE);
  const paginatedMenu = filteredMenu.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="overflow-x-hidden min-h-screen flex flex-col justify-between bg-gray-50">
      <div>
        <Navbar />

        {/* Hero Banner */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex w-full items-center justify-center mt-6 px-4"
        >
          <img
            src="/assets/banner2.jpg"
            alt="banner2"
            className="w-full max-w-5xl max-h-52 object-cover rounded-2xl shadow-md"
          />
        </motion.div>

        {/* Search & Dynamic Filter Toolbar */}
        <div className="max-w-6xl mx-auto px-4 mt-6">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-3 items-center justify-between">
            {/* Live Search Input */}
            <div className="relative w-full md:w-80">
              <FaMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                placeholder="Search food by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Restaurant Dropdown Filter */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <FaStore className="text-orange-500 text-sm hidden sm:block" />
              <select
                value={selectedRestaurant}
                onChange={(e) => setSelectedRestaurant(e.target.value)}
                className="w-full md:w-56 py-2.5 px-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
              >
                <option value="">All Partner Restaurants</option>
                {restaurants.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Veg / Non-Veg Quick Selector */}
            <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl w-full md:w-auto justify-center">
              {[
                { id: "all", label: "All" },
                { id: "veg", label: "Veg 🟢" },
                { id: "non-veg", label: "Non-Veg 🔴" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setVegFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    vegFilter === opt.id
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cuisine Filter Chips */}
          <div className="flex justify-center gap-2 mt-4 flex-wrap">
            {["All", "Indian", "Italian", "Chinese", "Mexican", "Japanese"].map((cuisine) => {
              const isSelected =
                (selectedCuisine === "" && cuisine === "All") ||
                selectedCuisine.toLowerCase() === cuisine.toLowerCase();
              return (
                <motion.button
                  key={cuisine}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`transition-all px-4 py-1.5 rounded-xl text-xs font-bold border cursor-pointer shadow-sm ${
                    isSelected
                      ? "bg-orange-500 text-white border-orange-500 shadow-orange-500/20"
                      : "bg-white border-gray-200 text-gray-700 hover:border-orange-500 hover:text-orange-500"
                  }`}
                  onClick={() => setSelectedCuisine(cuisine === "All" ? "" : cuisine)}
                >
                  {cuisine}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Subscription Info Banner */}
        {user && userPlan && (
          <div className="text-center mt-5">
            <h2 className="text-xl font-bold text-gray-800">
              Your Plan: <span className="text-orange-500">{userPlan}</span>
            </h2>
            <p className="text-xs font-semibold text-gray-500 mt-0.5">
              Meals in Cart: {orderCount}/{mealLimit === Infinity ? "Unlimited" : mealLimit}
            </p>
          </div>
        )}

        {/* Menu Grid */}
        <div className="max-w-6xl mx-auto p-4 mt-4">
          {loading ? (
            <div className="flex justify-center items-center py-24">
              <span className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></span>
            </div>
          ) : paginatedMenu.length > 0 ? (
            <MotionWrapper variant="container" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {paginatedMenu.map((item) => {
                const cartItem = cart.find((c) => c._id === item._id);
                const quantityInCart = cartItem?.quantity || 0;
                const isSoldOut = item.isAvailable === false;

                return (
                  <MotionWrapper
                    key={item._id}
                    className={`bg-white border rounded-2xl p-4 flex flex-col justify-between transition-all ${
                      isSoldOut
                        ? "border-gray-200 opacity-75"
                        : "border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1"
                    }`}
                  >
                    <div>
                      {/* Dish Thumbnail */}
                      <div
                        className="relative overflow-hidden rounded-xl mb-3 cursor-pointer group bg-gray-100"
                        onClick={() => {
                          setDetailItem(item);
                          setDetailQty(1);
                        }}
                      >
                        <img
                          src={getImageUrl(item.image)}
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/assets/hamburger.png";
                          }}
                          className="w-full h-40 object-cover group-hover:scale-105 transition duration-300 rounded-xl"
                        />

                        {/* Sold Out Banner */}
                        {isSoldOut && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                            <span className="bg-red-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
                              Sold Out
                            </span>
                          </div>
                        )}

                        {/* Top Badges */}
                        <div className="absolute top-2 right-2 flex items-center gap-1">
                          {item.rating && (
                            <span className="bg-white/95 backdrop-blur-sm px-2 py-0.5 rounded-full text-[11px] font-bold text-gray-800 shadow-sm flex items-center gap-0.5">
                              ⭐ {item.rating}
                            </span>
                          )}
                        </div>

                        {/* Restaurant Tag */}
                        {item.restaurantId?.name && (
                          <div className="absolute bottom-2 left-2 bg-black/75 backdrop-blur-sm text-white px-2 py-0.5 rounded-md text-[10px] font-semibold truncate max-w-[85%]">
                            {item.restaurantId.name}
                          </div>
                        )}
                      </div>

                      {/* Dish Header */}
                      <div className="flex items-start justify-between gap-1">
                        <div>
                          <h3
                            onClick={() => {
                              setDetailItem(item);
                              setDetailQty(1);
                            }}
                            className="text-base font-bold text-gray-900 leading-snug line-clamp-1 hover:text-orange-600 cursor-pointer"
                          >
                            {item.name}
                          </h3>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-[11px] bg-orange-50 text-orange-700 px-2 py-0.5 rounded-md font-medium">
                              {item.cuisine}
                            </span>
                            {item.prepTimeMins && (
                              <span className="text-[11px] text-gray-400 flex items-center gap-0.5">
                                <FaClock size={10} /> {item.prepTimeMins}m
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Veg / Non-Veg Indicator */}
                        {item.isVeg !== undefined && (
                          <span
                            className={`w-3.5 h-3.5 rounded-sm border-2 p-0.5 flex items-center justify-center mt-1 shrink-0 ${
                              item.isVeg ? "border-green-600" : "border-red-600"
                            }`}
                            title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                item.isVeg ? "bg-green-600" : "bg-red-600"
                              }`}
                            ></span>
                          </span>
                        )}
                      </div>

                      {/* Description Preview */}
                      {item.description && (
                        <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>

                    {/* Price and Cart Controls */}
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                      <div>
                        <span className="text-xs text-gray-400 block font-medium">Price</span>
                        <p className="text-lg font-black text-orange-600">Rs {item.price}</p>
                      </div>

                      {isSoldOut ? (
                        <button
                          disabled
                          className="bg-gray-200 text-gray-400 text-xs font-bold px-3 py-2 rounded-xl cursor-not-allowed"
                        >
                          Unavailable
                        </button>
                      ) : quantityInCart > 0 ? (
                        <div className="flex items-center gap-1.5 bg-orange-50 p-1 rounded-xl border border-orange-200">
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            className="bg-white text-orange-600 rounded-lg p-1.5 shadow-sm hover:bg-orange-600 hover:text-white transition cursor-pointer"
                            onClick={() => handleDecrement(item)}
                            aria-label="Decrease quantity"
                          >
                            <FaMinus size={9} />
                          </motion.button>
                          <span className="text-gray-900 font-bold text-xs min-w-[1.2rem] text-center">
                            {quantityInCart}
                          </span>
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            className="bg-orange-500 text-white rounded-lg p-1.5 shadow-sm hover:bg-orange-600 transition cursor-pointer"
                            onClick={() => handleIncrement(item)}
                            aria-label="Increase quantity"
                          >
                            <FaPlus size={9} />
                          </motion.button>
                        </div>
                      ) : (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          whileHover={{ scale: 1.05 }}
                          onClick={() => handleAddToCartWithGuard(item, 1)}
                          className="bg-orange-500 hover:bg-orange-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm shadow-orange-500/20 transition cursor-pointer flex items-center gap-1.5"
                        >
                          <FaPlus size={10} /> Add
                        </motion.button>
                      )}
                    </div>
                  </MotionWrapper>
                );
              })}
            </MotionWrapper>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100 max-w-xl mx-auto">
              <p className="text-xl font-bold text-gray-700 mb-2">No menu items match your search</p>
              <p className="text-sm text-gray-400 mb-4">Try clearing your filters or changing your search terms.</p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCuisine("");
                  setSelectedRestaurant("");
                  setVegFilter("all");
                }}
                className="bg-orange-500 text-white px-5 py-2 rounded-xl font-semibold hover:bg-orange-600 text-sm cursor-pointer shadow-sm"
              >
                Reset All Filters
              </button>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-10">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-xl text-sm font-semibold border bg-white border-gray-200 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-9 h-9 rounded-xl text-sm font-bold transition cursor-pointer ${
                    currentPage === page
                      ? "bg-orange-500 text-white shadow-md shadow-orange-500/30"
                      : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 rounded-xl text-sm font-semibold border bg-white border-gray-200 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Dish Detail Modal */}
      <AnimatePresence>
        {detailItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100"
            >
              {/* Modal Image Header */}
              <div className="relative h-60 bg-gray-100">
                <img
                  src={getImageUrl(detailItem.image)}
                  alt={detailItem.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/assets/hamburger.png";
                  }}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => setDetailItem(null)}
                  className="absolute top-4 right-4 bg-black/60 hover:bg-black text-white p-2 rounded-full cursor-pointer transition shadow"
                  aria-label="Close modal"
                >
                  <FaXmark size={14} />
                </button>
                {detailItem.isAvailable === false && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="bg-red-600 text-white text-sm font-black px-4 py-1.5 rounded-full uppercase tracking-wider">
                      Currently Sold Out
                    </span>
                  </div>
                )}
              </div>

              {/* Modal Body */}
              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-black text-gray-900">{detailItem.name}</h2>
                    <p className="text-xs text-orange-600 font-semibold mt-0.5">
                      {detailItem.restaurantId?.name || "FoodHub Kitchen"}
                      {detailItem.restaurantId?.location && ` • ${detailItem.restaurantId.location}`}
                    </p>
                  </div>
                  {detailItem.isVeg !== undefined && (
                    <span
                      className={`w-4 h-4 rounded-sm border-2 p-0.5 flex items-center justify-center mt-1 shrink-0 ${
                        detailItem.isVeg ? "border-green-600" : "border-red-600"
                      }`}
                      title={detailItem.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          detailItem.isVeg ? "bg-green-600" : "bg-red-600"
                        }`}
                      ></span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 mt-3">
                  <span className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-lg font-bold">
                    {detailItem.cuisine}
                  </span>
                  {detailItem.category && (
                    <span className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-lg font-bold">
                      {detailItem.category}
                    </span>
                  )}
                  {detailItem.prepTimeMins && (
                    <span className="text-xs text-gray-500 flex items-center gap-1 font-medium">
                      <FaClock size={11} /> {detailItem.prepTimeMins} mins
                    </span>
                  )}
                  {detailItem.rating && (
                    <span className="text-xs text-yellow-600 flex items-center gap-1 font-bold">
                      ⭐ {detailItem.rating}
                    </span>
                  )}
                </div>

                <p className="text-sm text-gray-600 mt-4 leading-relaxed">
                  {detailItem.description || "Prepared fresh with signature ingredients to deliver rich, authentic flavors."}
                </p>

                {/* Footer Controls */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                  <div>
                    <span className="text-xs text-gray-400 font-medium">Total Price</span>
                    <p className="text-2xl font-black text-orange-600">
                      Rs {detailItem.price * detailQty}
                    </p>
                  </div>

                  {detailItem.isAvailable !== false && (
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
                        <button
                          onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                          className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-gray-700 font-bold hover:bg-orange-500 hover:text-white transition cursor-pointer"
                        >
                          <FaMinus size={10} />
                        </button>
                        <span className="text-sm font-bold w-5 text-center">{detailQty}</span>
                        <button
                          onClick={() => setDetailQty((q) => q + 1)}
                          className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-gray-700 font-bold hover:bg-orange-500 hover:text-white transition cursor-pointer"
                        >
                          <FaPlus size={10} />
                        </button>
                      </div>

                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => {
                          handleAddToCartWithGuard(detailItem, detailQty);
                          setDetailItem(null);
                        }}
                        className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-orange-500/25 transition cursor-pointer"
                      >
                        Add to Cart
                      </motion.button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Single-Restaurant Cart Conflict Modal */}
      <AnimatePresence>
        {conflictModalData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 text-center"
            >
              <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-4">
                🏪
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-2">
                Replace Items in Cart?
              </h3>
              <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                Your cart currently contains dishes from <strong className="text-gray-900">{conflictModalData.currentRestName}</strong>.
                FoodHub orders are delivered from one restaurant at a time. Would you like to clear your cart and start a fresh order from <strong className="text-orange-600">{conflictModalData.newRestName}</strong>?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConflictModalData(null)}
                  className="flex-1 py-3 px-4 rounded-xl border border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-50 transition cursor-pointer"
                >
                  Keep Cart
                </button>
                <button
                  onClick={handleConfirmReplaceCart}
                  className="flex-1 py-3 px-4 rounded-xl bg-orange-500 text-white font-bold text-sm hover:bg-orange-600 shadow-md shadow-orange-500/25 transition cursor-pointer"
                >
                  Yes, Replace Cart
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

export default Menu;
