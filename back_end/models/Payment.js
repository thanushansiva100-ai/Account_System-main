import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema({
  paymentNo: { type: Number, index: true },          // auto-increment counter
  invoice: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice", required: true },
  date: { type: Date, required: true, default: () => new Date() },
  method: { type: String, enum: ["cash", "bank", "other"], required: true },
  amount: { type: Number, required: true, min: 0 },
  note: { type: String, default: "" },

  // if method === "bank"
  bank: { type: mongoose.Schema.Types.ObjectId, ref: "Bank", default: null },
  bankSnapshot: {
    accName: String,
    accNumber: String,
    branch: String,
    bankName: String
  }
}, { timestamps: true });

export default mongoose.model("Payment", PaymentSchema);
