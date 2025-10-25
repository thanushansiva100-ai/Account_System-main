import mongoose from "mongoose";

const BillItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", default: null },
    name: { type: String, required: true },
    qty: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    vatPercent: { type: Number, default: 0 },
  },
  { _id: false }
);

const BillSchema = new mongoose.Schema(
  {
    billNo: { type: String, unique: true, index: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: "Vendor", required: true },
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date },
    status: { type: String, enum: ["unpaid", "paid", "overdue"], default: "unpaid" },
    items: [BillItemSchema],
    subTotal: { type: Number, default: 0 },
    vatTotal: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    note: { type: String },
  },
  { timestamps: true }
);

// Auto-increment billNo before saving
BillSchema.pre("save", async function (next) {
  if (this.isNew && !this.billNo) {
    try {
      const lastBill = await mongoose
        .model("Bill")
        .findOne()
        .sort({ createdAt: -1 });
      let nextNumber = 1;
      if (lastBill && lastBill.billNo) {
        const lastNum = parseInt(lastBill.billNo.replace(/\D/g, ""), 10);
        nextNumber = lastNum + 1;
      }
      this.billNo = "BILL" + String(nextNumber).padStart(4, "0");
    } catch (err) {
      return next(err);
    }
  }
  next();
});

export default mongoose.model("Bill", BillSchema);
