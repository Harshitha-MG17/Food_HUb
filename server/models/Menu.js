import mongoose from "mongoose";

const MenuSchema = new mongoose.Schema(
  {
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    cuisine: { type: String, required: true },
    image: { type: String, default: "/assets/hamburger.png" },
    description: { type: String, default: "" },
    isVeg: { type: Boolean, default: true },
    isAvailable: { type: Boolean, default: true },
    category: {
      type: String,
      enum: ["Starter", "Main", "Dessert", "Beverage", "Side"],
      default: "Main",
    },
    rating: { type: Number, default: 4, min: 1, max: 5 },
    prepTimeMins: { type: Number, default: 20 },
  },
  { timestamps: true }
);

export default mongoose.models.Menu || mongoose.model("Menu", MenuSchema);
