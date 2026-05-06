import express from "express";
import {
  cancelAppointment,
  createAppointment,
  getAppointmentById,
  getMyAppointments,
  updateAppointmentStatus,
} from "../controllers/appointmentController.js";
import { authorizeRoles, protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", protect, authorizeRoles("patient"), createAppointment);
router.get("/my", protect, getMyAppointments);
router.get("/:id", protect, getAppointmentById);

router.patch(
  "/:id/status",
  protect,
  authorizeRoles("doctor", "admin"),
  updateAppointmentStatus,
);

router.patch("/:id/cancel", protect, cancelAppointment);

export default router;
