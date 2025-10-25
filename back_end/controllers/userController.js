import bcrypt from "bcryptjs";
import User from "../models/User.js";

export const getUsers = async (req, res) => {
  try {
    // Exclude admin user from the list
    const users = await User.find({ email: { $ne: "admin@example.com" } }, "-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addUser = async (req, res) => {
  try {
    const user = new User(req.body); // This will trigger the pre-save hook for hashing
    await user.save();
    res.status(201).json({ message: "User added" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (user.email === "admin@example.com") {
    return res.status(403).json({ error: "Cannot delete main admin" });
  }
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "User deleted" });
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

  // Exclude password from response
  const { _id, name, email: userEmail, role, sidebarAccess } = user;
  // Generate token (dummy for now, replace with JWT if needed)
  const token = "dummy-token";
  res.json({
    user: { _id, name, email: userEmail, role, sidebarAccess },
    token
  });
};

const handleAddUser = async (e) => {
  e.preventDefault();
  const userToSend = { ...user };
  if (editingId && !user.password) {
    delete userToSend.password; // Don't update password if blank
  }
  await fetch(`http://localhost:5001/api/users${editingId ? "/" + editingId : ""}`, {
    method: editingId ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userToSend)
  });
  // ...refresh user list...
};
