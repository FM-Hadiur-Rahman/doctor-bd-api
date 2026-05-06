import express from "express";
import {
  createDoctorProfile,
  getDoctorById,
  getDoctors,
  getMyDoctorProfile,
  getNearbyDoctors,
  updateDoctorProfile,
} from "../controllers/doctorController.js";
import { authorizeRoles, protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", getDoctors);
router.get("/nearby/search", getNearbyDoctors);
router.get("/:id", getDoctorById);

router.post("/profile", protect, authorizeRoles("doctor"), createDoctorProfile);

router.get(
  "/profile/me",
  protect,
  authorizeRoles("doctor"),
  getMyDoctorProfile,
);

router.patch(
  "/profile",
  protect,
  authorizeRoles("doctor"),
  updateDoctorProfile,
);

export default router;
