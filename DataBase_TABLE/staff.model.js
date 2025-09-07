import mongoose from "mongoose";

const { Schema, model } = mongoose;

const staffSchema = new Schema({
  staffId: { type: String, required: true, unique: true }, // e.g., ST001
  staffName: { type: String, required: true, trim: true },
  role: { type: String, enum: ["Waiter", "Chef", "Manager", "Cleaner"], default: "Waiter" },
  contactNumber: { type: String }, // optional
  email: { type: String, lowercase: true, unique: true, sparse: true }, // optional
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const Staff = model("Staff", staffSchema);

export default Staff;
