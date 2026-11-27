import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "../models/User.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

export const seedAdmin = async () => {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@foodhub.com").toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123456";

  const existingAdmin = await User.findOne({ 
    $or: [{ email: adminEmail }, { role: "admin" }] 
  });

  if (existingAdmin) {
    console.log(`ℹ️ Admin user already exists (${existingAdmin.email})`);
    return existingAdmin;
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  const adminUser = await User.create({
    name: "Platform Administrator",
    email: adminEmail,
    password: hashedPassword,
    role: "admin",
    restaurantId: null,
  });

  console.log(`✅ Admin created successfully: ${adminEmail}`);
  return adminUser;
};

// If run directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error("❌ MONGO_URI is missing in .env");
    process.exit(1);
  }

  mongoose
    .connect(mongoUri)
    .then(async () => {
      console.log("Connected to MongoDB for admin seeding...");
      await seedAdmin();
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error("❌ Error seeding admin:", err);
      process.exit(1);
    });
}

export default seedAdmin;
