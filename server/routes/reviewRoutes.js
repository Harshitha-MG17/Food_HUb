import express from "express";
import { addReview, getRestaurantReviews } from "../controllers/reviewController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get public restaurant reviews
router.get("/restaurant-reviews", getRestaurantReviews);
router.get("/restaurant-reviews/:restaurantId", getRestaurantReviews);

// Add review (optional auth: uses user token if available)
router.post("/add-review", (req, res, next) => {
  const token = req.header("Authorization");
  if (token) {
    return authMiddleware(req, res, next);
  }
  next();
}, addReview);

export default router;
