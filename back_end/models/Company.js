import mongoose from "mongoose";

const companySchema = new mongoose.Schema({
  name: String,
  address: String,
  city: String,
  postalCode: String,
  phone: String,
  email: String,
  vatId: { type: String, required: true }
});

const Company = mongoose.model("Company", companySchema);
export default Company;