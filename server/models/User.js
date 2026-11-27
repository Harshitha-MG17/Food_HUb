import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "restaurant", "customer"], required: true, default: "customer" },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", default: null }
}, { timestamps: true });

UserSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  }
});

export default mongoose.models.User || mongoose.model("User", UserSchema);
