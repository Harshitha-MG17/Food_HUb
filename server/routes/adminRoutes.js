import express from "express";
import { 
    addRestaurant, 
    getRestaurants, 
    deleteRestaurant, 
    getUsers, 
    deleteUsers,
    getAdminStats
} from "../controllers/adminController.js";
import { authMiddleware, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// Apply auth and require admin role on all /api/admin/* endpoints
router.use(authMiddleware, requireRole("admin"));

router.get("/stats", getAdminStats);
router.post("/add-restaurant", addRestaurant);
router.get("/restaurants", getRestaurants);
router.delete("/restaurant/:id", deleteRestaurant);
router.get("/users", getUsers);
router.delete("/user/:id", deleteUsers);

export default router;
