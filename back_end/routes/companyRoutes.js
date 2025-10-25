import express from "express";
import { getCompany, saveCompany } from "../controllers/companyController.js";

const router = express.Router();

router.get("/", getCompany);
router.post("/", saveCompany);

export default router;