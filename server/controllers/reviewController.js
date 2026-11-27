import Review from "../models/Review.js";
import Restaurant from "../models/Restaurant.js";

export const addReview = async (req, res) => {
  const { customername, rating, comment, restaurantId } = req.body;
  try {
    if (!rating || !comment) {
      return res.status(400).json({ message: "Rating and comment are required." });
    }

    const review = await Review.create({
      customername: customername || req.user?.name || "Customer",
      customerId: req.user?.id || null,
      restaurantId: restaurantId || null,
      rating: Number(rating),
      comment,
    });

    // Update restaurant average rating if restaurantId is provided
    if (restaurantId) {
      const allRestaurantReviews = await Review.find({ restaurantId });
      const avgRating =
        allRestaurantReviews.reduce((sum, r) => sum + r.rating, 0) / allRestaurantReviews.length;
      await Restaurant.findByIdAndUpdate(restaurantId, {
        rating: Math.round(avgRating * 10) / 10,
      });
    }

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRestaurantReviews = async (req, res) => {
  try {
    const restaurantId = req.params.restaurantId || req.query.restaurantId;
    const filter = restaurantId ? { restaurantId } : {};

    const reviews = await Review.find(filter)
      .populate("restaurantId", "name")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
