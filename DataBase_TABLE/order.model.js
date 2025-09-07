// models/Order.js
import mongoose from "mongoose";
const { Schema, model } = mongoose;

const orderItemSchema = new Schema(
  {
    itemName: { type: String, required: true },
    price:    { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    total:    { type: Number, required: true, min: 0 }, // will be auto-filled
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    userId:     { type: Schema.Types.ObjectId, ref: "User", required: true },
    items:      { type: [orderItemSchema], required: true },
    orderTotal: { type: Number, required: true },
    status:     { type: String, enum: ["pending","approved","rejected"], default: "pending" },
    createdAt:  { type: Date, default: Date.now }
  }
);

// Auto-calc item totals and orderTotal if not provided
orderSchema.pre("validate", function (next) {
  this.items = this.items.map(i => ({
    ...i,
    total: (i.total ?? (i.price * i.quantity))
  }));
  this.orderTotal = this.items.reduce((sum, i) => sum + i.total, 0);
  next();
});

export default model("Order", orderSchema);
