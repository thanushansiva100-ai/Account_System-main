import mongoose from "mongoose";

const BillPaymentSchema = new mongoose.Schema(
  {
    paymentNo: { type: Number, index: true },
    bill: { type: mongoose.Schema.Types.ObjectId, ref: "Bill", required: true },
    date: { type: Date, required: true, default: () => new Date() },
    method: { type: String, enum: ["cash", "bank", "other"], required: true },
    amount: { type: Number, required: true, min: 0 },
    note: { type: String, default: "" },
    bank: { type: mongoose.Schema.Types.ObjectId, ref: "Bank", default: null },
    bankSnapshot: {
      bankName: String,
      accName: String,
      accNumber: String,
      branch: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model("BillPayment", BillPaymentSchema);
