import express from "express";
import { 
  placeOrder, 
  getCustomerOrders, 
  getRestaurantOrders, 
  updateOrderStatus 
} from "../controllers/orderController.js";
import { authMiddleware, requireRole, requireOwnRestaurant } from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer only routes
router.post("/place-order", authMiddleware, requireRole("customer"), placeOrder);
router.get("/my-orders", authMiddleware, requireRole("customer"), getCustomerOrders);

// Restaurant owner & admin routes
router.get(
  "/orderrestaurant/:id", 
  authMiddleware, 
  requireRole("restaurant", "admin"), 
  requireOwnRestaurant, 
  getRestaurantOrders
);

router.put(
  "/update-status/:id", 
  authMiddleware, 
  requireRole("restaurant", "admin"), 
  requireOwnRestaurant, 
  updateOrderStatus
);

export default router;
