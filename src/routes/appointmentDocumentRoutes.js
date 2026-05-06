import express from "express";
import {
  deleteDocument,
  getAppointmentDocuments,
  updateDocumentByDoctor,
  uploadDocument,
} from "../controllers/appointmentDocumentController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { uploadAppointmentDocument } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.get("/:appointmentId", protect, getAppointmentDocuments);

router.post(
  "/:appointmentId",
  protect,
  (req, res, next) => {
    uploadAppointmentDocument.single("document")(req, res, (err) => {
      if (err) {
        console.error("UPLOAD ERROR:", err);
        return res.status(500).json({
          success: false,
          message: err.message,
          error: err,
        });
      }

      next();
    });
  },
  uploadDocument,
);

router.delete("/document/:id", protect, deleteDocument);
router.patch("/document/:id", protect, updateDocumentByDoctor);

export default router;
