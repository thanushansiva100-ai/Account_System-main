import express from "express";
import { createBank, getBanks, getBank, updateBank, deleteBank } from "../controllers/bankController.js";

const router = express.Router();

router.post("/", createBank);
router.get("/", getBanks);
router.get("/:id", getBank);
router.put("/:id", updateBank);
router.delete("/:id", deleteBank);

export default router;