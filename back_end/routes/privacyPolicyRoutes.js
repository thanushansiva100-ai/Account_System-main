import express from "express";
import privacyPolicyController from "../controllers/privacyPolicyController.js";

const router = express.Router();

router.get("/", privacyPolicyController.getPolicy);
router.put("/", privacyPolicyController.updatePolicy);

export default router;
