import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

const addUser = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    const email = "admin@example.com";
    const password = "password123";

    // Remove existing user to avoid double hashing
    await User.deleteMany({ email });

    const user = new User({ email, password });
    await user.save();

    console.log("User added successfully:", email);
    mongoose.connection.close();
  } catch (err) {
    console.error("Error adding user:", err.message);
    mongoose.connection.close();
  }
};

export default addUser;
