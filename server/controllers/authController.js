import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ✅ Helper to issue JWT
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, restaurantId: user.restaurantId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// ✅ Helper to format user response without password
const formatUserResponse = (user) => {
  const userObj = user.toObject ? user.toObject() : { ...user };
  delete userObj.password;
  return userObj;
};

// ✅ Customer Registration (Role forced to customer, ignores role/restaurantId in body)
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Name is required." });
    }

    if (!email || !emailRegex.test(email.trim())) {
      return res.status(400).json({ message: "Please provide a valid email address." });
    }

    if (!password || password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Explicitly enforce role as "customer" and restaurantId as null
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "customer",
      restaurantId: null,
    });

    res.status(201).json({
      message: "Registration successful!",
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Server error during registration.", error: error.message });
  }
};

// ✅ Customer Login (Strictly 'customer' role)
export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    if (user.role !== "customer") {
      return res.status(403).json({
        message: user.role === "restaurant"
          ? "This login is for customers only. Please use the Restaurant Owner login."
          : "This login is for customers only. Please use the Admin login.",
      });
    }

    const token = generateToken(user);
    res.json({ token, user: formatUserResponse(user) });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login.", error: error.message });
  }
};

// ✅ Restaurant Owner Login (Strictly 'restaurant' role)
export const ownerLogin = async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    if (user.role !== "restaurant") {
      return res.status(403).json({
        message: "This login is for restaurant owners only. Customers should use the customer login.",
      });
    }

    const token = generateToken(user);
    res.json({ token, user: formatUserResponse(user) });
  } catch (error) {
    console.error("Owner login error:", error);
    res.status(500).json({ message: "Server error during owner login.", error: error.message });
  }
};

// ✅ Admin Login (Strictly 'admin' role)
export const adminLogin = async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    if (user.role !== "admin") {
      return res.status(403).json({
        message: "This login is for platform administrators only.",
      });
    }

    const token = generateToken(user);
    res.json({ token, user: formatUserResponse(user) });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ message: "Server error during admin login.", error: error.message });
  }
};
