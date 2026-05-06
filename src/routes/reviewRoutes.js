import express from "express";
import {
  createReview,
  getDoctorReviews,
  hideReview,
} from "../controllers/reviewController.js";
import { authorizeRoles, protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", protect, authorizeRoles("patient"), createReview);
router.get("/doctor/:doctorId", getDoctorReviews);
router.patch("/:id/hide", protect, authorizeRoles("admin"), hideReview);

export default router;
