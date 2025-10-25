import mongoose from "mongoose";

const bankSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    accountNumber: { type: String, required: true },
    owner: { type: String, required: true },
    branch: { type: String, required: true },
    accountType: { type: String, required: true },
  },
  { timestamps: true }
);

const Bank = mongoose.model("Bank", bankSchema);
export default Bank;