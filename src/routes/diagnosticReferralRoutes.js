import express from "express";
import {
  createDiagnosticReferral,
  getMyDiagnosticCenterReferrals,
  getMyDoctorReferrals,
  updateReferralStatus,
  uploadReferralReport,
} from "../controllers/diagnosticReferralController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { uploadAppointmentDocument } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.post("/", protect, createDiagnosticReferral);

router.get("/doctor/my", protect, getMyDoctorReferrals);

router.get("/center/my", protect, getMyDiagnosticCenterReferrals);

router.patch("/:id/status", protect, updateReferralStatus);

router.post(
  "/:id/report",
  protect,
  uploadAppointmentDocument.single("document"),
  uploadReferralReport,
);

export default router;
