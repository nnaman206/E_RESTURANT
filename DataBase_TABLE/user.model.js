import mongoose from "mongoose";
const { Schema, model } = mongoose;

// Table booking schema
const bookSlotSchema = new Schema({
  tableNumber: { type: Number, default: 0 },
  tableStaff: { type: String, default: "" }
});

// Staff assignment schema
const staffAllottedSchema = new Schema({
  staffId: { type: String, required: true },
  staffName: { type: String, default: "" },
  role: { type: String, default: "Waiter" }
});

// Food order schema
const foodOrderSchema = new Schema({
  itemName: { type: String, required: true },  
  quantity: { type: Number, default: 1 },
  price: { type: Number, required: true },     
  total: { type: Number }, // can compute pre-save
  orderedAt: { type: Date, default: Date.now }
});

// User schema
const userSchema = new Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, immutable: true },
  isActive: { type: Boolean, default: false },

  bookSlots: [bookSlotSchema],
  foodOrders: [foodOrderSchema],
  staffAllotted: [staffAllottedSchema],

  // 👇 New field
  approvedOrders: [
    {
      orderId: { type: Schema.Types.ObjectId, ref: "Order" },
      approvedAt: { type: Date, default: Date.now }
    }
  ]
});


foodOrderSchema.pre("save", function (next) {
  if (this.price && this.quantity) {
    this.total = this.price * this.quantity;
  }
  next();
});

const User = model("User", userSchema);
export default User;
