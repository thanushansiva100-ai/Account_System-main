import mongoose from "mongoose";

const PrivacyPolicySchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

const PrivacyPolicy = mongoose.model("PrivacyPolicy", PrivacyPolicySchema);
export default PrivacyPolicy;
