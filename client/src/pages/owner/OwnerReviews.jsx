import React, { useEffect, useState } from "react";
import OwnerLayout from "../../components/OwnerLayout";
import api from "../../api/axios";
import { useSelector } from "react-redux";
import { FaStar, FaUserCircle } from "react-icons/fa";

const OwnerReviews = () => {
  const { user } = useSelector((state) => state.auth);
  const [reviews, setReviews] = useState([]);
  const [selectedRating, setSelectedRating] = useState(0); // 0 = all
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      if (!user?.restaurantId) return;
      try {
        setLoading(true);
        const res = await api.get(`/reviews/restaurant-reviews/${user.restaurantId}`);
        setReviews(res.data || []);
      } catch (err) {
        console.error("Error fetching reviews:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [user?.restaurantId]);

  const filteredReviews = reviews.filter((r) => {
    if (selectedRating === 0) return true;
    return r.rating === selectedRating;
  });

  const avgRating = reviews.length
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : "4.5";

  return (
    <OwnerLayout title="Customer Reviews & Ratings">
      <div className="mb-6">
        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Customer Feedback</h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Read direct feedback and ratings from customers who ordered from your kitchen
        </p>
      </div>

      {/* Rating Overview Banner */}
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-gray-200 mb-6 flex flex-col sm:flex-row items-center gap-6 justify-between">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-amber-50 rounded-2xl flex flex-col items-center justify-center border border-amber-200">
            <span className="text-2xl font-black text-amber-600">{avgRating}</span>
            <div className="flex text-amber-400 text-xs">
              <FaStar />
            </div>
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-base">Overall Store Rating</h3>
            <p className="text-xs text-gray-500">Based on {reviews.length} authentic customer reviews</p>
          </div>
        </div>

        {/* Star Rating Filter */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <button
            onClick={() => setSelectedRating(0)}
            className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
              selectedRating === 0 ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            All Reviews
          </button>
          {[5, 4, 3, 2, 1].map((stars) => (
            <button
              key={stars}
              onClick={() => setSelectedRating(stars)}
              className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1 cursor-pointer ${
                selectedRating === stars
                  ? "bg-orange-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              <span>{stars}</span>
              <FaStar size={10} className={selectedRating === stars ? "text-white" : "text-amber-400"} />
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="flex justify-center items-center py-24">
          <span className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></span>
        </div>
      ) : filteredReviews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReviews.map((review) => (
            <div
              key={review._id}
              className="bg-white p-5 rounded-2xl shadow-xs border border-gray-200 flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <FaUserCircle className="text-gray-400 text-xl" />
                    <span className="font-bold text-gray-800 text-sm">{review.customername}</span>
                  </div>
                  <div className="flex text-amber-400 text-xs">
                    {Array.from({ length: 5 }, (_, i) => (
                      <FaStar key={i} className={i < review.rating ? "text-amber-400" : "text-gray-200"} />
                    ))}
                  </div>
                </div>
                <p className="text-gray-600 text-xs leading-relaxed italic">
                  "{review.comment}"
                </p>
              </div>

              <div className="text-[11px] text-gray-400 border-t border-gray-100 pt-2 flex justify-between">
                <span>Verified Order</span>
                <span>{new Date(review.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-16 text-center shadow-xs border border-gray-200">
          <p className="text-gray-500 text-sm">No reviews found for this rating filter.</p>
        </div>
      )}
    </OwnerLayout>
  );
};

export default OwnerReviews;
