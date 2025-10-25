import express from "express";
import * as authController from "../controllers/authController.js";

const router = express.Router();

// Forgot password, OTP, and reset password
router.post("/forgot-password", authController.forgotPassword);
router.post("/verify-otp", authController.verifyOtp);
router.post("/reset-password", authController.resetPassword);
router.post("/login", authController.login);

export default router;
