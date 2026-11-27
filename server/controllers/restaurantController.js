import multer from "multer";
import path from "path";
import bcrypt from "bcryptjs";
import Menu from "../models/Menu.js";
import Order from "../models/Order.js";
import Restaurant from "../models/Restaurant.js";
import User from "../models/User.js";
import Review from "../models/Review.js";

// Set up storage engine for uploaded images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/images");
  },
  filename: (req, file, cb) => {
    const fileExtension = path.extname(file.originalname);
    const fileName = `${Date.now()}-${file.fieldname}${fileExtension}`;
    cb(null, fileName);
  },
});

const upload = multer({ storage: storage });

// Route for adding menu item
export const addMenuItem = [
  upload.single("image"),
  async (req, res) => {
    const { name, price, cuisine, description, isVeg, category, imageUrl } = req.body;

    try {
      if (!name || !price || !cuisine) {
        return res.status(400).json({ message: "Name, price, and cuisine are required." });
      }

      // Support uploaded file or pasted URL
      let image = "/assets/hamburger.png";
      if (req.file) {
        image = `/uploads/images/${req.file.filename}`;
      } else if (imageUrl && imageUrl.trim()) {
        image = imageUrl.trim();
      }

      const menuItem = await Menu.create({
        restaurantId: req.user.restaurantId,
        name: name.trim(),
        price: Number(price),
        cuisine: cuisine.trim(),
        image,
        description: description ? description.trim() : "",
        isVeg: isVeg === "true" || isVeg === true,
        category: category || "Main",
        isAvailable: true,
      });

      res.status(201).json(menuItem);
    } catch (error) {
      console.error("Error adding menu item:", error);
      res.status(500).json({ message: error.message });
    }
  },
];

// Edit existing menu item
export const updateMenuItem = [
  upload.single("image"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { name, price, cuisine, description, isVeg, isAvailable, category, imageUrl } = req.body;

      const menuItem = await Menu.findById(id);
      if (!menuItem) {
        return res.status(404).json({ message: "Menu item not found" });
      }

      if (menuItem.restaurantId.toString() !== req.user.restaurantId.toString()) {
        return res.status(403).json({ message: "Forbidden. Menu item belongs to another restaurant." });
      }

      if (name) menuItem.name = name.trim();
      if (price !== undefined) menuItem.price = Number(price);
      if (cuisine) menuItem.cuisine = cuisine.trim();
      if (description !== undefined) menuItem.description = description.trim();
      if (isVeg !== undefined) menuItem.isVeg = isVeg === "true" || isVeg === true;
      if (isAvailable !== undefined) menuItem.isAvailable = isAvailable === "true" || isAvailable === true;
      if (category) menuItem.category = category;

      // Handle image replacement if provided
      if (req.file) {
        menuItem.image = `/uploads/images/${req.file.filename}`;
      } else if (imageUrl && imageUrl.trim()) {
        menuItem.image = imageUrl.trim();
      }

      await menuItem.save();
      res.json(menuItem);
    } catch (error) {
      console.error("Error updating menu item:", error);
      res.status(500).json({ message: error.message });
    }
  },
];

// Instant availability toggle
export const toggleAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const menuItem = await Menu.findById(id);

    if (!menuItem) {
      return res.status(404).json({ message: "Menu item not found" });
    }

    if (menuItem.restaurantId.toString() !== req.user.restaurantId.toString()) {
      return res.status(403).json({ message: "Forbidden. Menu item belongs to another restaurant." });
    }

    menuItem.isAvailable = req.body.isAvailable !== undefined ? req.body.isAvailable : !menuItem.isAvailable;
    await menuItem.save();

    res.json(menuItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark all items unavailable
export const markAllUnavailable = async (req, res) => {
  try {
    const restaurantId = req.user.restaurantId;
    await Menu.updateMany({ restaurantId }, { isAvailable: false });
    res.json({ message: "All menu items have been marked as unavailable." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getallmenu = async (req, res) => {
  try {
    const allmenu = await Menu.find()
      .populate("restaurantId", "name location cuisines isOpen rating image deliveryTimeMins")
      .sort({ createdAt: -1 });
    res.json(allmenu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find().select(
      "name location cuisines rating image isOpen deliveryTimeMins description"
    );
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMenu = async (req, res) => {
  const restaurantId = req.params.id;
  try {
    const menu = await Menu.find({ restaurantId }).sort({ createdAt: -1 });
    res.json(menu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteMenu = async (req, res) => {
  try {
    await Menu.findByIdAndDelete(req.params.id);
    res.json({ message: "Menu deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Owner Dashboard Statistics & Analytics
export const getOwnerStats = async (req, res) => {
  try {
    const restaurantId = req.user.restaurantId;
    const range = req.query.range || "7d"; // 'today', '7d', '30d'

    const now = new Date();
    let startDate = new Date();

    if (range === "today") {
      startDate.setHours(0, 0, 0, 0);
    } else if (range === "30d") {
      startDate.setDate(now.getDate() - 30);
    } else {
      // Default 7d
      startDate.setDate(now.getDate() - 7);
    }

    // All orders for this restaurant
    const allOrders = await Order.find({ restaurantId })
      .populate("customerId", "name")
      .populate("items.menuItemId", "name price")
      .sort({ createdAt: -1 });

    const restaurant = await Restaurant.findById(restaurantId);

    // Filter orders by range
    const rangeOrders = allOrders.filter((o) => new Date(o.createdAt) >= startDate);

    // Today's orders
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayOrders = allOrders.filter((o) => new Date(o.createdAt) >= todayStart);

    const ordersToday = todayOrders.length;
    const revenueToday = todayOrders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
    const pendingOrders = allOrders.filter((o) => ["Pending", "Paid", "Accepted", "Preparing"].includes(o.status)).length;
    
    const totalDeliveredOrPaid = allOrders.filter((o) => o.status !== "Cancelled");
    const avgOrderValue = totalDeliveredOrPaid.length
      ? Math.round(
          totalDeliveredOrPaid.reduce((sum, o) => sum + o.totalPrice, 0) / totalDeliveredOrPaid.length
        )
      : 0;

    const avgRating = restaurant?.rating || 4.5;

    // Time-series revenue chart data
    const dayBuckets = {};
    const numDays = range === "today" ? 1 : range === "30d" ? 30 : 7;

    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      dayBuckets[key] = { date: key, revenue: 0, orders: 0 };
    }

    rangeOrders.forEach((order) => {
      const key = new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      if (dayBuckets[key] && order.status !== "Cancelled") {
        dayBuckets[key].revenue += order.totalPrice || 0;
        dayBuckets[key].orders += 1;
      }
    });

    const revenueOverTime = Object.values(dayBuckets);

    // Orders by status
    const statusCounts = {};
    allOrders.forEach((o) => {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    });
    const ordersByStatus = Object.keys(statusCounts).map((status) => ({
      name: status,
      value: statusCounts[status],
    }));

    // Top selling items
    const itemMap = {};
    allOrders.forEach((order) => {
      if (order.status !== "Cancelled") {
        order.items.forEach((item) => {
          const name = item.menuItemId?.name || "Dish";
          if (!itemMap[name]) itemMap[name] = { name, count: 0, revenue: 0 };
          itemMap[name].count += item.quantity || 1;
          itemMap[name].revenue += (item.menuItemId?.price || 0) * (item.quantity || 1);
        });
      }
    });

    const topSellingItems = Object.values(itemMap)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Recent orders (last 6)
    const recentOrders = allOrders.slice(0, 6).map((o) => ({
      orderId: o._id,
      customerName: o.customerId?.name || "Customer",
      totalPrice: o.totalPrice,
      status: o.status,
      createdAt: o.createdAt,
      itemsCount: o.items.length,
    }));

    res.json({
      kpis: {
        ordersToday,
        revenueToday,
        pendingOrders,
        avgOrderValue,
        avgRating,
        isOpen: restaurant?.isOpen ?? true,
        restaurantName: restaurant?.name || "My Restaurant",
      },
      revenueOverTime,
      ordersByStatus,
      topSellingItems,
      recentOrders,
    });
  } catch (error) {
    console.error("Error computing owner stats:", error);
    res.status(500).json({ message: error.message });
  }
};

// ✅ Toggle Restaurant Open/Closed Status
export const toggleRestaurantOpenStatus = async (req, res) => {
  try {
    const restaurantId = req.user.restaurantId;
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });

    restaurant.isOpen = req.body.isOpen !== undefined ? req.body.isOpen : !restaurant.isOpen;
    await restaurant.save();

    res.json({ isOpen: restaurant.isOpen, message: `Restaurant is now ${restaurant.isOpen ? "Open" : "Closed"}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Get Restaurant Profile
export const getRestaurantProfile = async (req, res) => {
  try {
    const restaurantId = req.user.restaurantId;
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Update Restaurant Profile
export const updateRestaurantProfile = async (req, res) => {
  try {
    const restaurantId = req.user.restaurantId;
    const { name, description, location, cuisines, image, deliveryTimeMins } = req.body;

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });

    if (name) restaurant.name = name.trim();
    if (description !== undefined) restaurant.description = description.trim();
    if (location) restaurant.location = location.trim();
    if (Array.isArray(cuisines)) restaurant.cuisines = cuisines;
    if (image) restaurant.image = image.trim();
    if (deliveryTimeMins) restaurant.deliveryTimeMins = Number(deliveryTimeMins);

    await restaurant.save();
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Change Owner Password
export const changeOwnerPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: "New password must be at least 8 characters long." });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect current password." });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password updated successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};