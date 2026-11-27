import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { MdDelete } from "react-icons/md";
import api from "../api/axios";
import { toast } from "react-toastify";
import getImageUrl from "../utils/imageUrl";

const RestaurantMenu = () => {
  const { user } = useSelector((state) => state.auth);

  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/restaurant/get-menu/${user?.restaurantId}`);
      setMenu(response.data || []);
      setError(null);
    } catch (err) {
      setError("Error fetching menu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.restaurantId) {
      fetchMenu();
    }
  }, [user?.restaurantId]);

  const handleDelete = async (menuId) => {
    if (!window.confirm("Are you sure you want to delete this menu item?")) {
      return;
    }

    try {
      const response = await api.delete(`/restaurant/deletemenu/${menuId}`);
      toast.success(response.data.message || "Menu item deleted successfully");
      setMenu((prevMenu) => prevMenu.filter((item) => item._id !== menuId));
    } catch (err) {
      console.error("Error deleting menu item:", err);
      toast.error(err.response?.data?.message || "Error deleting menu item.");
    }
  };

  if (loading) return <div className="p-4 text-center text-gray-500">Loading menu...</div>;
  if (error) return <div className="p-4 text-red-500">{error}</div>;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Restaurant Menu</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-100 text-gray-700">
              <th className="py-3 px-4 text-left font-semibold">Image</th>
              <th className="py-3 px-4 text-left font-semibold">Name</th>
              <th className="py-3 px-4 text-left font-semibold">Price</th>
              <th className="py-3 px-4 text-left font-semibold">Cuisine</th>
              <th className="py-3 px-4 text-center font-semibold">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {menu.length > 0 ? (
              menu.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50 transition">
                  <td className="py-2.5 px-4">
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/assets/hamburger.png";
                      }}
                      className="w-14 h-14 object-cover rounded-xl shadow-sm"
                    />
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-gray-800">{item.name}</td>
                  <td className="py-2.5 px-4 font-bold text-orange-600">Rs {item.price}</td>
                  <td className="py-2.5 px-4 text-gray-600">{item.cuisine}</td>
                  <td className="py-2.5 px-4 text-center">
                    <button
                      className="bg-red-500 hover:bg-red-600 p-2 rounded-lg text-white cursor-pointer transition shadow-sm"
                      onClick={() => handleDelete(item._id)}
                      aria-label="Delete menu item"
                    >
                      <MdDelete size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="py-8 text-center text-gray-500">
                  No menu items found for your restaurant.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RestaurantMenu;
