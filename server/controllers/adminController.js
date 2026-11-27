import User from "../models/User.js";
import Restaurant from "../models/Restaurant.js";
import Menu from "../models/Menu.js";
import Order from "../models/Order.js";
import Review from "../models/Review.js";
import Payment from "../models/Payment.js";
import bcrypt from "bcryptjs";

// ✅ Add Restaurant & Auto-Generate Password
export const addRestaurant = async (req, res) => {
    const { name, location, ownerEmail, password } = req.body;

    try {
        if (!name || !location || !ownerEmail || !password) {
            return res.status(400).json({ message: "All fields are required." });
        }

        const normalizedEmail = ownerEmail.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(400).json({ message: "User with this email already exists." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Create Restaurant
        const restaurant = await Restaurant.create({
            name: name.trim(),
            location: location.trim(),
            ownerEmail: normalizedEmail,
        });

        // Create Restaurant User
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "restaurant",
            restaurantId: restaurant._id,
        });

        res.status(201).json({
            message: "Restaurant added successfully!",
            restaurant,
            credentials: { email: normalizedEmail, password },
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Get All Restaurants
export const getRestaurants = async (req, res) => {
    try {
        const restaurants = await Restaurant.find().sort({ createdAt: -1 });
        res.json(restaurants);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Delete Restaurant (Cascade delete owner user, menu items, and reviews)
export const deleteRestaurant = async (req, res) => {
    try {
        const restaurantId = req.params.id;
        const restaurant = await Restaurant.findById(restaurantId);
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found." });
        }

        // Cascade delete owner User, Menu items, and associated Reviews
        await User.deleteMany({ restaurantId });
        await Menu.deleteMany({ restaurantId });
        await Review.deleteMany({ restaurantId });
        await Restaurant.findByIdAndDelete(restaurantId);

        res.json({ message: "Restaurant and associated user, menu items, and reviews deleted successfully." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Get All Users (Never return password hashes)
export const getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password").sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Delete User (Prevent admin deleting themselves)
export const deleteUsers = async (req, res) => {
    try {
        const targetUserId = req.params.id;
        if (req.user && req.user.id === targetUserId) {
            return res.status(400).json({ message: "You cannot delete your own admin account." });
        }

        const deletedUser = await User.findByIdAndDelete(targetUserId);
        if (!deletedUser) {
            return res.status(404).json({ message: "User not found." });
        }

        res.json({ message: "User deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Admin Dashboard Platform Stats
export const getAdminStats = async (req, res) => {
    try {
        const [totalRestaurants, totalUsers, totalOrders, totalReviews, orders, activeSubscriptions] =
            await Promise.all([
                Restaurant.countDocuments(),
                User.countDocuments(),
                Order.countDocuments(),
                Review.countDocuments(),
                Order.find().select("totalPrice"),
                Payment.countDocuments(),
            ]);

        const totalRevenue = orders.reduce((sum, order) => sum + (order.totalPrice || 0), 0);

        res.json({
            totalRestaurants,
            totalUsers,
            totalOrders,
            totalReviews,
            totalRevenue,
            activeSubscriptions,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};