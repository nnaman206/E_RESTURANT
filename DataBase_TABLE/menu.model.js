// models/Menu.js
import mongoose from "mongoose";
const { Schema, model } = mongoose;

const menuSchema = new Schema(
  {
    // This field links a menu item to a specific user (e.g., a restaurant admin or owner).
    // It is a reference to a document in the 'User' collection.
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User", // This must match the model name you used for your user schema
      required: true,
      index: true // Adds an index for faster queries on this field
    },
    itemName: { type: String, required: true, trim: true },
    price:    { type: Number, required: true, min: 0 },
    category: {
      type: String,
      enum: ["Starter", "Main", "Dessert", "Drink"],
      default: "Main"
    },
    available: { type: Boolean, default: true },
    description: String
  },
  { timestamps: true }
);

export default model("Menu", menuSchema);
