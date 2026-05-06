import mongoose from "mongoose";

const diagnosticCenterProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    centerName: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    division: {
      type: String,
      trim: true,
    },

    district: {
      type: String,
      trim: true,
    },

    services: [
      {
        type: String,
        trim: true,
      },
    ],

    isVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [90.4125, 23.8103],
      },
    },
  },
  { timestamps: true },
);

const DiagnosticCenterProfile = mongoose.model(
  "DiagnosticCenterProfile",
  diagnosticCenterProfileSchema,
);
diagnosticCenterProfileSchema.index({ location: "2dsphere" });
export default DiagnosticCenterProfile;
