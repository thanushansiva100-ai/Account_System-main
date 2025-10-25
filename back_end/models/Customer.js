import mongoose from "mongoose";

const customerSchema = new mongoose.Schema({
  customerId: { type: String, unique: true },
  name: { type: String, required: true },
  email: String,
  phone: String,
  location: String,
  description: String,
}, { timestamps: true });

export default mongoose.model("Customer", customerSchema);
