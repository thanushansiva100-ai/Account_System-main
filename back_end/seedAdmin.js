import mongoose from "mongoose";
import User from "./models/User.js";

export async function seedAdminUser() {
  const adminEmail = "admin@example.com";
  const adminExists = await User.findOne({ email: adminEmail });
  if (!adminExists) {
    await User.create({
      name: "Admin1",
      email: "admin@example.com",
      password: "admin123",
      role: "admin",
      sidebarAccess: [
        "dashboard",
        "sales",
        "purchase",
        "reports",
        "vat",
        "products",
        "bank",
        "settings"
        
      ]
    });
    console.log("Default admin user created.");
  } else {
    console.log("Admin user already exists.");
  }
}