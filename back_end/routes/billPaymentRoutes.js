// routes/billPaymentRoutes.js
import express from "express";
import * as ctrl from "../controllers/billPaymentController.js";

const router = express.Router();

// ✅ New: list all bill payments (for dashboard / reports)
router.get("/", ctrl.listAll);

// Existing routes
router.get("/bill/:billId", ctrl.listByBill);
router.post("/", ctrl.create);
router.put("/:id", ctrl.update);
router.delete("/:id", ctrl.remove);
router.get("/:id/printable", ctrl.printable);

export default router;
