import express from "express";
import {
  blockDate,
  createOrUpdateAvailability,
  getDoctorAvailabilityByDate,
  getMyAvailability,
  unblockDate,
} from "../controllers/availabilityController.js";
import { authorizeRoles, protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/doctor/:doctorId/date/:date", getDoctorAvailabilityByDate);

router.post("/", protect, authorizeRoles("doctor"), createOrUpdateAvailability);

router.get("/my", protect, authorizeRoles("doctor"), getMyAvailability);

router.patch("/block", protect, authorizeRoles("doctor"), blockDate);

router.patch("/unblock", protect, authorizeRoles("doctor"), unblockDate);

export default router;
