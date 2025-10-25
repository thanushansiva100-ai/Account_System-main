import mongoose from "mongoose";
import Counter from "./Counter.js";

const vendorSchema = new mongoose.Schema(
  {
    vendorId: { type: String, unique: true },
    name: { type: String, required: true },
    vatId: { type: String, default: "" },
    address: String,
    email: String,
    phone: String,
    city: String,
    country: String,
    postalCode: String,
    description: String,
  },
  { timestamps: true }
);

vendorSchema.pre("save", async function (next) {
  if (this.vendorId) return next();

  try {
    const counter = await Counter.findOneAndUpdate(
      { _id: "vendorId" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    this.vendorId = `VO${counter.seq}`;
    next();
  } catch (err) {
    next(err);
  }
});

const Vendor = mongoose.model("Vendor", vendorSchema);
export default Vendor;
