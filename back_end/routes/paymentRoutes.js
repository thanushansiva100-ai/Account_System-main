import express from "express";
import * as ctrl from "../controllers/paymentController.js";

const router = express.Router();

router.get("/", ctrl.listAll);
router.get("/invoice/:invoiceId", ctrl.listByInvoice);
router.post("/", ctrl.create);
router.put("/:id", ctrl.update);
router.delete("/:id", ctrl.remove);
router.get("/:id/printable", ctrl.printable);

export default router;
