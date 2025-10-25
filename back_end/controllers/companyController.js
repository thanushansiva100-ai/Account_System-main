import Company from "../models/Company.js";

export const getCompany = async (req, res) => {
  try {
    const company = await Company.findOne();
    res.json(company || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const saveCompany = async (req, res) => {
  try {
    let company = await Company.findOne();
    if (company) {
      Object.assign(company, req.body);
      await company.save();
    } else {
      company = new Company(req.body);
      await company.save();
    }
    res.json(company);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};