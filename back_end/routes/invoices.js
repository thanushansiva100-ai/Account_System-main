import express from "express";
import * as ctrl from "../controllers/invoiceController.js";

const router = express.Router();

router.get("/", ctrl.list);
router.get("/next-number", ctrl.getNextInvoiceNo);
// Check if a product is used in any invoice
router.get("/isProductUsed/check", ctrl.isProductUsed);
router.get("/:id", ctrl.get);
router.post("/", ctrl.create);
router.put("/:id", ctrl.update);
router.delete("/:id", ctrl.remove);

export default router;
