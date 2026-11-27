import Order from "../models/Order.js";
import Menu from "../models/Menu.js";
import Payment from "../models/Payment.js";

// ✅ Allowed status transitions for orders
export const ALLOWED_TRANSITIONS = {
  Pending: ["Accepted", "Cancelled"],
  Paid: ["Accepted", "Cancelled"],
  Accepted: ["Preparing", "Cancelled"],
  Preparing: ["Out for delivery", "Cancelled"],
  "Out for delivery": ["Delivered", "Cancelled"],
  Delivered: [],
  Cancelled: [],
};

// ✅ Place order with server-side price recomputation, restaurant check, and subscription limit
export const placeOrder = async (req, res) => {
  const { restaurantId, items, address } = req.body;

  try {
    if (!address || !address.trim()) {
      return res.status(400).json({ message: "Delivery address is required." });
    }

    if (!restaurantId) {
      return res.status(400).json({ message: "Restaurant ID is required." });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Order must contain at least one item." });
    }

    // 1. Verify active subscription plan and meal limits
    const activePayment = await Payment.findOne({
      customerId: req.user.id,
      expiryDate: { $gte: new Date() },
    }).sort({ createdAt: -1 });

    if (!activePayment) {
      return res.status(400).json({
        message: "An active subscription plan is required to place an order. Please subscribe first.",
      });
    }

    const mealLimit = activePayment.planType === "Basic" ? 3 : activePayment.planType === "Standard" ? 6 : Infinity;
    const totalQuantity = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

    if (totalQuantity <= 0) {
      return res.status(400).json({ message: "Order item quantities must be greater than zero." });
    }

    if (totalQuantity > mealLimit) {
      return res.status(400).json({
        message: `Meal limit exceeded for your ${activePayment.planType} plan! Maximum allowed is ${mealLimit} meals.`,
      });
    }

    // 2. Fetch and verify all menu items from database
    const itemIds = items.map((i) => i.menuItemId);
    const dbMenuItems = await Menu.find({ _id: { $in: itemIds } });

    if (dbMenuItems.length !== itemIds.length) {
      return res.status(400).json({ message: "One or more menu items could not be found." });
    }

    // 3. Verify all items belong to this restaurant and recalculate total price
    let calculatedTotalPrice = 0;
    const formattedItems = [];

    for (const item of items) {
      const dbItem = dbMenuItems.find((m) => m._id.toString() === item.menuItemId.toString());

      if (!dbItem) {
        return res.status(400).json({ message: `Item ${item.menuItemId} does not exist.` });
      }

      if (dbItem.restaurantId.toString() !== restaurantId.toString()) {
        return res.status(400).json({
          message: `Item '${dbItem.name}' does not belong to the selected restaurant.`,
        });
      }

      const qty = parseInt(item.quantity, 10);
      if (isNaN(qty) || qty < 1) {
        return res.status(400).json({ message: `Invalid quantity for '${dbItem.name}'.` });
      }

      calculatedTotalPrice += dbItem.price * qty;
      formattedItems.push({
        menuItemId: dbItem._id,
        quantity: qty,
      });
    }

    // 4. Create order with trusted server-calculated total price
    const order = await Order.create({
      customerId: req.user.id,
      restaurantId,
      items: formattedItems,
      totalPrice: calculatedTotalPrice,
      address: address.trim(),
      status: "Pending",
    });

    const populatedOrder = await Order.findById(order._id)
      .populate("customerId", "name email")
      .populate("restaurantId", "name location")
      .populate("items.menuItemId", "name price image");

    // 5. Emit real-time notification to restaurant room if Socket.IO is initialized
    if (req.app.get("io")) {
      const io = req.app.get("io");
      io.to(`restaurant:${restaurantId}`).emit("order:new", populatedOrder);
    }

    res.status(201).json({ message: "Order placed successfully!", order: populatedOrder });
  } catch (error) {
    console.error("Error placing order:", error);
    res.status(500).json({ message: "Failed to place order", error: error.message });
  }
};

// ✅ Fetch orders of logged-in customer (Returns empty array 200 if none found)
export const getCustomerOrders = async (req, res) => {
  try {
    const customerId = req.user.id;

    const orders = await Order.find({ customerId })
      .populate("restaurantId", "name location")
      .populate({
        path: "items.menuItemId",
        select: "name price image cuisine",
      })
      .sort({ createdAt: -1 });

    // Always return 200 with array
    res.status(200).json(orders || []);
  } catch (error) {
    console.error("Error fetching customer orders:", error);
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};

// ✅ Fetch orders of a restaurant (Guarded against deleted references)
export const getRestaurantOrders = async (req, res) => {
  try {
    const restaurantId = req.params.id;

    const orders = await Order.find({ restaurantId })
      .populate("customerId", "name email")
      .populate("items.menuItemId", "name price image")
      .sort({ createdAt: -1 });

    const formattedOrders = orders.map((order) => ({
      _id: order._id,
      orderId: order._id,
      customerName: order.customerId?.name || "Customer",
      customerEmail: order.customerId?.email || "",
      items: order.items
        .filter((item) => item.menuItemId) // Guard against deleted menu items
        .map((item) => ({
          menuItemId: item.menuItemId._id,
          itemName: item.menuItemId.name,
          price: item.menuItemId.price,
          quantity: item.quantity,
          image: item.menuItemId.image,
        })),
      address: order.address,
      totalPrice: order.totalPrice,
      status: order.status,
      cancellationReason: order.cancellationReason || "",
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    }));

    res.status(200).json(formattedOrders);
  } catch (error) {
    console.error("Error fetching restaurant orders:", error);
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};

// ✅ Update order status with transition validation & ownership check
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Role verification: restaurant owners can only update orders of their own restaurant
    if (req.user.role === "restaurant" && order.restaurantId.toString() !== req.user.restaurantId?.toString()) {
      return res.status(403).json({ message: "Forbidden. Order belongs to another restaurant." });
    }

    // Validate state transition
    const currentStatus = order.status;
    const validNextStatuses = ALLOWED_TRANSITIONS[currentStatus] || [];

    // Allow setting to same status (no-op) or valid transition
    if (status !== currentStatus && !validNextStatuses.includes(status)) {
      return res.status(400).json({
        message: `Cannot transition order status from '${currentStatus}' to '${status}'. Allowed: ${validNextStatuses.join(", ") || "none"}`,
      });
    }

    order.status = status;
    if (status === "Cancelled" && reason) {
      order.cancellationReason = reason;
    }
    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate("customerId", "name email")
      .populate("restaurantId", "name")
      .populate("items.menuItemId", "name price image");

    // Real-time broadcast to customer & restaurant
    if (req.app.get("io")) {
      const io = req.app.get("io");
      io.to(`customer:${order.customerId}`).emit("order:statusUpdate", {
        orderId: order._id,
        status: order.status,
        updatedAt: order.updatedAt,
      });
      io.to(`restaurant:${order.restaurantId}`).emit("order:updated", populatedOrder);
    }

    res.json(populatedOrder);
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ message: "Failed to update order status", error: error.message });
  }
};
