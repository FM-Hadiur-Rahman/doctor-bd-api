import mongoose from "mongoose";

const diagnosticReferralSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
    },

    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DoctorProfile",
      required: true,
    },

    diagnosticCenter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DiagnosticCenterProfile",
      required: true,
    },

    tests: [
      {
        type: String,
        required: true,
        trim: true,
      },
    ],

    note: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "completed", "cancelled"],
      default: "pending",
    },

    reportDocument: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AppointmentDocument",
    },

    completedAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

const DiagnosticReferral = mongoose.model(
  "DiagnosticReferral",
  diagnosticReferralSchema,
);

export default DiagnosticReferral;
