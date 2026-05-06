import express from "express";
import {
  createDoctorReferral,
  getReceivedDoctorReferrals,
  getSentDoctorReferrals,
  updateDoctorReferralStatus,
} from "../controllers/doctorReferralController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createDoctorReferral);

router.get("/sent", protect, getSentDoctorReferrals);

router.get("/received", protect, getReceivedDoctorReferrals);

router.patch("/:id/status", protect, updateDoctorReferralStatus);

export default router;
