import jwt from "jsonwebtoken";
import Menu from "../models/Menu.js";
import Order from "../models/Order.js";

export const authMiddleware = (req, res, next) => {
  const authHeader = req.header("Authorization");

  if (!authHeader) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  try {
    const token = authHeader.replace("Bearer ", "").trim();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach user details to request: { id, role, restaurantId }
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
};

export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required." });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden. Insufficient permissions." });
    }
    next();
  };
};

export const requireOwnRestaurant = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Authentication required." });
  }

  // Admins are allowed to manage any restaurant
  if (req.user.role === "admin") {
    return next();
  }

  if (req.user.role !== "restaurant" || !req.user.restaurantId) {
    return res.status(403).json({ message: "Forbidden. You are not associated with a restaurant." });
  }

  const userRestaurantId = req.user.restaurantId.toString();

  // 1. Direct param match (e.g. /orderrestaurant/:id or /get-menu/:id)
  const targetId = req.params.id || req.params.restaurantId || req.body.restaurantId;
  if (targetId && targetId.toString() === userRestaurantId) {
    return next();
  }

  // 2. If targetId refers to a MenuItem (for edit / delete)
  if (req.params.id) {
    try {
      const menuItem = await Menu.findById(req.params.id);
      if (menuItem) {
        if (menuItem.restaurantId.toString() === userRestaurantId) {
          req.menuItem = menuItem;
          return next();
        } else {
          return res.status(403).json({ message: "Forbidden. Menu item belongs to another restaurant." });
        }
      }

      // 3. If targetId refers to an Order (for status update)
      const order = await Order.findById(req.params.id);
      if (order) {
        if (order.restaurantId.toString() === userRestaurantId) {
          req.order = order;
          return next();
        } else {
          return res.status(403).json({ message: "Forbidden. Order belongs to another restaurant." });
        }
      }
    } catch (err) {
      return res.status(400).json({ message: "Invalid resource identifier." });
    }
  }

  // If path doesn't have an ID parameter, but user is restaurant owner, verify they act on their own restaurant
  if (!req.params.id && req.body.restaurantId) {
    if (req.body.restaurantId.toString() === userRestaurantId) {
      return next();
    }
    return res.status(403).json({ message: "Forbidden. Target restaurant mismatch." });
  }

  // Fallback: If no id param is present and user is verified restaurant owner
  if (!req.params.id) {
    return next();
  }

  return res.status(403).json({ message: "Forbidden. Restaurant ownership mismatch." });
};

export default authMiddleware;
