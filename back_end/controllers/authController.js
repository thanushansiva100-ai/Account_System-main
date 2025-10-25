import crypto from "crypto";
import nodemailer from "nodemailer";
// Send OTP to email for password reset
export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ error: "User not found" });
  // Generate OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  user.resetOtp = otp;
  user.resetOtpExpires = Date.now() + 10 * 60 * 1000; // 10 min expiry
  await user.save();
  // Send OTP email (simple nodemailer setup)
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Your OTP for Password Reset",
      text: `Your OTP is: ${otp}`,
    });
    res.json({ success: true });
  } catch (err) {
    console.error("Failed to send OTP:", err);
    res.status(500).json({ error: "Failed to send OTP", details: err.message });
  }
};

// Verify OTP
export const verifyOtp = async (req, res) => {
  const { email, otp } = req.body;
  const user = await User.findOne({ email });
  if (!user || !user.resetOtp || !user.resetOtpExpires) return res.status(400).json({ error: "Invalid request" });
  if (user.resetOtp !== otp) return res.status(400).json({ error: "Invalid OTP" });
  if (Date.now() > user.resetOtpExpires) return res.status(400).json({ error: "OTP expired" });
  res.json({ success: true });
};

// Reset password
export const resetPassword = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !user.resetOtp || !user.resetOtpExpires) return res.status(400).json({ error: "Invalid request" });
  if (Date.now() > user.resetOtpExpires) return res.status(400).json({ error: "OTP expired" });
  // Set new password (hash if needed)
  user.password = password;
  user.resetOtp = null;
  user.resetOtpExpires = null;
  await user.save();
  res.json({ success: true });
};
import User from "../models/User.js";
import jwt from "jsonwebtoken";

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { userId: user._id, role: user.role, permissions: user.permissions },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        sidebarAccess: user.sidebarAccess || [],
        permissions: user.permissions // if you use permissions elsewhere
      }
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};