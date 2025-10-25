import express from "express";
import * as billCtrl from "../controllers/billController.js";

const router = express.Router();


// Bill CRUD
router.get("/", billCtrl.list);
router.get("/next-number", billCtrl.getNextBillNo);
router.get("/isProductUsed/check", billCtrl.isProductUsed); // <-- new endpoint
router.get("/:id", billCtrl.get);
router.post("/", billCtrl.create);
router.put("/:id", billCtrl.update);
router.delete("/:id", billCtrl.remove);


export default router;
