import express from "express";
import {
  createClinicReferral,
  getMyClinicReferrals,
  getPatientClinicReferrals,
} from "../controllers/clinicReferralController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createClinicReferral);

router.get("/doctor/my", protect, getMyClinicReferrals);

router.get("/patient/my", protect, getPatientClinicReferrals);

export default router;
