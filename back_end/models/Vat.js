import mongoose from "mongoose";

const VatSchema = new mongoose.Schema({
  transactionId: { type: String, required: true },
  referenceNo: { type: String }, // Bill or Invoice number for display
  amount: { type: Number, required: true },
  inputVat: { type: Number, default: 0 },
  outputVat: { type: Number, default: 0 },
  date: { type: Date, default: Date.now },
  vatId: { type: String, default: "" } // Vendor VAT ID
});

const VatRateSchema = new mongoose.Schema({
  description: { type: String, required: true },
  percent: { type: Number, required: true }
});

export const VatTransaction = mongoose.model("VatTransaction", VatSchema);
export const VatRate = mongoose.model("VatRate", VatRateSchema);
