import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  productId: String,
  name: String,
  category: String,
  description: String,
  type: String,
}, { timestamps: true });

export default mongoose.model("Product", productSchema);
