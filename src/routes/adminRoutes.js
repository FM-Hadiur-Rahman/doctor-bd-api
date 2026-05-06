import express from "express";
import {
  getAdminStats,
  getPendingDoctors,
  rejectDoctor,
  verifyDoctor,
} from "../controllers/adminController.js";
import { authorizeRoles, protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("admin"));

router.get("/stats", getAdminStats);
router.get("/doctors/pending", getPendingDoctors);
router.patch("/doctors/:id/verify", verifyDoctor);
router.delete("/doctors/:id/reject", rejectDoctor);

export default router;
