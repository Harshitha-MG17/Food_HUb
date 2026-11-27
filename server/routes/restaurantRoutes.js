import express from "express";
import {
  addMenuItem,
  updateMenuItem,
  toggleAvailability,
  markAllUnavailable,
  getallmenu,
  getAllRestaurants,
  getMenu,
  deleteMenu,
  getOwnerStats,
  toggleRestaurantOpenStatus,
  getRestaurantProfile,
  updateRestaurantProfile,
  changeOwnerPassword,
} from "../controllers/restaurantController.js";
import {
  authMiddleware,
  requireRole,
  requireOwnRestaurant,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/menu", getallmenu);
router.get("/all", getAllRestaurants);

// Restaurant Owner protected routes
router.get(
  "/owner/stats",
  authMiddleware,
  requireRole("restaurant", "admin"),
  getOwnerStats
);

router.get(
  "/owner/profile",
  authMiddleware,
  requireRole("restaurant", "admin"),
  getRestaurantProfile
);

router.put(
  "/owner/profile",
  authMiddleware,
  requireRole("restaurant", "admin"),
  updateRestaurantProfile
);

router.patch(
  "/owner/toggle-status",
  authMiddleware,
  requireRole("restaurant", "admin"),
  toggleRestaurantOpenStatus
);

router.put(
  "/owner/change-password",
  authMiddleware,
  requireRole("restaurant", "admin"),
  changeOwnerPassword
);

// Menu CRUD & Availability
router.get("/get-menu/:id", authMiddleware, getMenu);
router.post(
  "/add-menu",
  authMiddleware,
  requireRole("restaurant", "admin"),
  addMenuItem
);
router.put(
  "/menu/:id",
  authMiddleware,
  requireRole("restaurant", "admin"),
  requireOwnRestaurant,
  updateMenuItem
);
router.patch(
  "/menu/:id/toggle-availability",
  authMiddleware,
  requireRole("restaurant", "admin"),
  requireOwnRestaurant,
  toggleAvailability
);
router.patch(
  "/menu/mark-all-unavailable",
  authMiddleware,
  requireRole("restaurant", "admin"),
  markAllUnavailable
);
router.delete(
  "/deletemenu/:id",
  authMiddleware,
  requireRole("restaurant", "admin"),
  requireOwnRestaurant,
  deleteMenu
);

export default router;
