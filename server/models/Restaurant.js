import mongoose from "mongoose";

const RestaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: { type: String, required: true },
    ownerEmail: { type: String, required: true, unique: true, lowercase: true, trim: true },
    cuisines: { type: [String], default: [] },
    image: { type: String, default: "/assets/banner1.jpg" },
    rating: { type: Number, default: 4.5, min: 1, max: 5 },
    isOpen: { type: Boolean, default: true },
    deliveryTimeMins: { type: Number, default: 30 },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Restaurant || mongoose.model("Restaurant", RestaurantSchema);
