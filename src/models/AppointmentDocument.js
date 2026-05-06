import mongoose from "mongoose";

const appointmentDocumentSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    fileName: {
      type: String,
      required: true,
    },

    publicId: {
      type: String,
      required: true,
    },

    originalName: {
      type: String,
      required: true,
    },

    fileUrl: {
      type: String,
      required: true,
    },

    fileType: {
      type: String,
      required: true,
    },

    fileSize: {
      type: Number,
      default: 0,
    },

    resourceType: {
      type: String,
      enum: ["image", "raw"],
      default: "image",
    },

    documentType: {
      type: String,
      enum: [
        "prescription",
        "test_report",
        "xray",
        "scan",
        "medical_history",
        "other",
      ],
      default: "other",
    },

    note: {
      type: String,
      default: "",
    },
    doctorNote: {
      type: String,
      default: "",
    },
    source: {
      type: String,
      enum: ["patient", "doctor", "diagnostic_center"],
      default: "patient",
    },

    diagnosticReferral: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DiagnosticReferral",
    },

    isImportant: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const AppointmentDocument = mongoose.model(
  "AppointmentDocument",
  appointmentDocumentSchema,
);

export default AppointmentDocument;
