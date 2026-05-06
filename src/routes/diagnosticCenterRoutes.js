import express from "express";
import {
  createDiagnosticCenterProfile,
  getAllDiagnosticCenters,
  getMyDiagnosticCenterProfile,
  updateMyDiagnosticCenterProfile,
  verifyDiagnosticCenter,
} from "../controllers/diagnosticCenterController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getAllDiagnosticCenters);

router
  .route("/me")
  .get(protect, getMyDiagnosticCenterProfile)
  .post(protect, createDiagnosticCenterProfile)
  .patch(protect, updateMyDiagnosticCenterProfile);

router.patch("/:id/verify", protect, verifyDiagnosticCenter);

export default router;
