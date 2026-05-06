import express from "express";
import {
  createPrescription,
  getMyPrescriptions,
  getPrescriptionById,
} from "../controllers/prescriptionController.js";
import { authorizeRoles, protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", protect, authorizeRoles("doctor"), createPrescription);
router.get("/my", protect, getMyPrescriptions);
router.get("/:id", protect, getPrescriptionById);

export default router;
